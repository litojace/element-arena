/**
 * The game's sound of a dumped round (kit-dump.ts, or a match from
 * scripts/pvp-video/dump.ts), and how closely it keeps to the skills:
 *
 *   ROUND=<dump.json> OUT=<folder> npx playwright test \
 *     --config scripts/skill-sfx/playwright.config.ts play-match.spec.ts --trace off
 *
 * Writes OUT/today.wav and OUT/new.wav (48 kHz stereo, at the player's
 * default effects level; ONLY=today or new writes just that one; MUSIC=1
 * adds the match's song and its result's; BEDS=-3,-6 tries your beds 3 dB and
 * others' 6 dB under the game's), and OUT/timing.json:
 * every clip with its start, and every bed's first and last sound in the
 * rendered samples against its skill's first and last snapshot.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { followSeat, asSeat } from "../pvp-video/timeline";
import { checkWire } from "./wire-check";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const ROUND = resolve(process.env.ROUND ?? "skill-sfx/kit.json");
const OUT = resolve(process.env.OUT ?? "skill-sfx");
const MUSIC = !!process.env.MUSIC;
/** ONLY=today (in a checkout of main, say) ONLY=new, or ONLY=game
 * (the game's other sounds with today's skills): that file alone. */
const ONLY = process.env.ONLY;
const VERSIONS = ONLY ? [ONLY] : ["today", "new"];
const BEDS = process.env.BEDS?.split(",").map(Number);
if (BEDS && (BEDS.length !== 2 || BEDS.some(Number.isNaN)))
  throw new Error(`BEDS=<yours dB>,<others dB>, got "${process.env.BEDS}"`);
/** BEFORE=<intro.json>: the menus on the way in, before the first snapshot. */
const before =
  process.env.BEFORE && JSON.parse(readFileSync(process.env.BEFORE, "utf8"));
const bedLevels = BEDS && { yours: BEDS[0], others: BEDS[1] };

test("the game's sound of a round", async ({ page }) => {
  test.setTimeout(600_000);
  page.on("console", (m) => {
    if (m.type() !== "info" && m.type() !== "debug") console.log(m.text());
  });
  const dump = JSON.parse(readFileSync(ROUND, "utf8"));
  checkWire(dump.snaps, ROUND);
  const seat = Number(process.env.PLAYER ?? followSeat(dump));
  const snaps = dump.snaps.map((s: object) => asSeat(s, seat));
  // The harness plays a silent stand-in for each song: here the real one.
  await page.route(/\/music\/[a-z-]+\.m4a$/, (route) =>
    route.fulfill({
      path: join(
        ROOT,
        "apps/client/src/music",
        new URL(route.request().url()).pathname.split("/").pop()!,
      ),
      contentType: "audio/mp4",
    }),
  );
  await page.goto("/");
  const inGame = (options: object) =>
    page.evaluate(
      async ({ root, snaps, options }) => {
        const src = (f: string) => `/@fs${root}/${f}`;
        const game = await import(src("scripts/skill-sfx/offline-game.ts"));
        const report = await import(src("scripts/skill-sfx/sound-report.ts"));
        const { wavBase64 } = await import(src("tests/visual/sfx-measure.ts"));
        const { buffer, started, dropped, sheetBytes, gameBytes } =
          await game.playMatch(snaps, options);
        const envelope: number[] = game.envelope(buffer);
        return {
          sheetBytes: sheetBytes as number,
          gameBytes: gameBytes as number,
          loudest: Math.max(...envelope),
          clips: report.clipReport(started) as object[],
          dropped: dropped as object[],
          beds: report.bedReport(snaps, envelope) as object[],
          wav: wavBase64(buffer) as string,
        };
      },
      { root: ROOT, snaps, options },
    );
  mkdirSync(OUT, { recursive: true });
  for (const sounds of VERSIONS) {
    const { wav, loudest } = await inGame({
      sounds,
      music: MUSIC,
      bedLevels,
      before,
      cues: dump.cues,
    });
    writeFileSync(join(OUT, `${sounds}.wav`), Buffer.from(wav, "base64"));
    expect(loudest, `${sounds}.wav is silent`).toBeGreaterThan(0.01);
  }
  if (ONLY) return;
  const { clips, dropped, sheetBytes, gameBytes } = await inGame({
    sounds: "new",
    music: false,
    bedLevels,
  });
  const { beds } = await inGame({
    sounds: "new",
    music: false,
    bedsOnly: true,
    bedLevels,
  });
  writeFileSync(
    join(OUT, "timing.json"),
    JSON.stringify(
      {
        sheetMB: +(sheetBytes / 1e6).toFixed(2),
        gameMB: +(gameBytes / 1e6).toFixed(2),
        clips,
        dropped,
        beds,
      },
      null,
      1,
    ),
  );
  console.log(JSON.stringify(beds));
});
