/**
 * The launch Reel's sound (README.md here): the match song and
 * every fight's own effects at the frame they happen, rendered by the
 * game's code (scripts/pvp-video/game-sound.ts) to OUT/sound.wav. The edit
 * levels it and fades it out.
 *
 *   PW_CHROMIUM=<chrome> npx playwright test \
 *     --config scripts/instagram/launch-reel/playwright.config.ts sound.spec.ts
 */
import { test } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  realSongs,
  renderGameSound,
  type SoundFrame,
} from "../../pvp-video/game-sound";
import { WARM } from "./cast-window";
import { PICKED } from "./picked";
import { FADE, FPS, OUT, type FightName } from "./plan";
import { CUTS, TOTAL } from "./timing";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../..",
);
const SILENT: SoundFrame = {
  phase: "playing",
  remaining: 60,
  won: false,
  me: { x: 0, y: 0, ult: 0 },
  events: [],
};
/**
 * The song over its level in the game, in dB: these fights are four or five
 * casters at once, and the cards and the end card have the song alone, so
 * at the game's own level the Reel's last 9 s would drop away.
 */
const MUSIC_DB = 4;
/**
 * Where the song starts, in seconds: the bar where its full band comes in
 * (140 beats a minute, the fifth bar), past the quiet intro.
 */
const SONG_FROM = 7.24;

/**
 * A fight's frames as its first fighter hears them, from the shot's start
 * until the next shot begins to show. A snapshot repeats its last events,
 * so each is kept once, and those from before the shot are dropped.
 */
function heard(name: FightName, seconds: number): SoundFrame[] {
  const dump: any[] = JSON.parse(
    readFileSync(`${OUT}/dumps/${PICKED[name]}.json`, "utf8"),
  );
  const ids = (snap: any) => snap.events.map((e: any) => e.id as number);
  let last = Math.max(0, ...dump.slice(0, WARM).flatMap(ids));
  return dump
    .slice(WARM, WARM + Math.round((seconds - FADE) * FPS))
    .map((snap) => {
      const me = snap.players.find((p: any) => p.id === "me");
      if (!me) throw new Error(`launch-reel: no "me" in ${PICKED[name]}.json`);
      const events = snap.events.filter((e: any) => e.id > last);
      last = Math.max(last, ...ids(snap));
      return { ...SILENT, me: { x: me.x, y: me.y, ult: 0 }, events };
    });
}

test("sound", async ({ page }) => {
  test.setTimeout(600_000);
  const timeline = Array.from(
    { length: Math.round(TOTAL * FPS) },
    () => SILENT,
  );
  // Each fight numbers its own events: one running count over the Reel.
  let id = 0;
  for (const { shot, start, seconds } of CUTS)
    if (shot in PICKED)
      heard(shot as FightName, seconds).forEach((frame, f) => {
        timeline[Math.round(start * FPS) + f] = {
          ...frame,
          events: frame.events.map((e) => ({ ...e, id: ++id })),
        };
      });
  await realSongs(page, ROOT);
  await page.goto("/");
  const wav = await page.evaluate(renderGameSound, {
    root: ROOT,
    timeline,
    tick: FPS,
    tail: 0,
    songFrom: SONG_FROM,
    backgroundGain: 10 ** (MUSIC_DB / 20),
  });
  writeFileSync(`${OUT}/sound.wav`, Buffer.from(wav, "base64"));
  console.log(`sound: ${TOTAL.toFixed(1)} s, ${id} events`);
});
