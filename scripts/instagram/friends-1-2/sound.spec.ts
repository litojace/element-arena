/**
 * The Reel's sound (README.md here), by the game's own code: the Spire's
 * song, every blow as the rescuer hears it, the victory tune at the win.
 *
 *   TAKE=<dir>/<id> OUT=<dir> npx playwright test \
 *     --config scripts/instagram/friends-1-2/playwright.config.ts sound --trace off
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { realSongs, renderGameSound } from "../../pvp-video/game-sound";
import { FPS, FROM, SONG_FROM, TO } from "./plan";
import { readTake } from "./take";

const { TAKE = "", OUT = "" } = process.env;
/** The background song a little under the game's level in a Reel (owner, 8
 * Dec): -3 dB. */
const SONG_GAIN = 10 ** (-3 / 20);

test("sound", async ({ page }) => {
  test.setTimeout(300_000);
  const root = path.resolve(".");
  const snaps = readTake(`${TAKE}.json`);
  const at = (frame: number) => snaps[Math.min(frame, snaps.length - 1)];
  const first = Math.round(FROM * FPS);
  // Blows from before the first frame were heard before it.
  const heard = new Set(at(first - 1).events.map((e: any) => e.id));
  const timeline = Array.from(
    { length: Math.round((TO - FROM) * FPS) },
    (_, f) => {
      const s = at(first + f);
      const me = s.players.find((p: any) => p.id === "me");
      return {
        phase: s.phase,
        remaining: 60,
        won: true,
        me: { x: me.x, y: me.y, ult: me.ult ?? 0 },
        events: s.events.filter((e: any) => !heard.has(e.id)),
      };
    },
  );
  await realSongs(page, root);
  await page.goto("/");
  const wav = await page.evaluate(renderGameSound, {
    root,
    timeline,
    tick: FPS,
    tail: 0,
    song: "spire" as const,
    songFrom: SONG_FROM,
    backgroundGain: SONG_GAIN,
  });
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/sound.wav`, Buffer.from(wav, "base64"));
});
