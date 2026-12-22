/**
 * Renders the launch Reel's sound with the game's own code (README.md here,
 * scripts/pvp-video/game-sound.ts): the song for the Reel's whole length to
 * OUT/song.wav, and each game sound it keeps (hits.ts), alone, to
 * OUT/clips/. mix.ts puts them together.
 *
 *   PW_CHROMIUM=<chrome> npx playwright test \
 *     --config scripts/instagram/launch-reel/playwright.config.ts sound.spec.ts
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  realSongs,
  renderGameSound,
  type SoundFrame,
} from "../../pvp-video/game-sound";
import { CLIPS } from "./hits";
import { FPS, OUT } from "./plan";
import { SONG_FROM } from "./song";
import { TOTAL_FRAMES } from "./timing";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../..",
);
/** The player who hears a clip also makes it, so it plays full and centred. */
const ME = { x: 800, y: 450, ult: 0 };
const SILENT: SoundFrame = {
  phase: "playing",
  remaining: 60,
  won: false,
  me: ME,
  events: [],
};
const CLIP_FRAMES = 2 * FPS;

test("sound", async ({ page }) => {
  test.setTimeout(600_000);
  mkdirSync(`${OUT}/clips`, { recursive: true });
  await realSongs(page, ROOT);
  await page.goto("/");
  const render = async (file: string, timeline: SoundFrame[], song: 0 | 1) => {
    const wav = await page.evaluate(renderGameSound, {
      root: ROOT,
      timeline,
      tick: FPS,
      tail: 0,
      songFrom: SONG_FROM,
      backgroundGain: song,
    });
    writeFileSync(`${OUT}/${file}`, Buffer.from(wav, "base64"));
  };
  const silence = (frames: number) =>
    Array.from({ length: frames }, () => SILENT);
  await render("song.wav", silence(TOTAL_FRAMES), 1);
  for (const [name, event] of Object.entries(CLIPS)) {
    const by = { ...ME, id: 1, owner: "me", source: "me", target: "foe" };
    const timeline = silence(CLIP_FRAMES);
    timeline[0] = { ...SILENT, events: [{ ...by, ...event }] };
    await render(`clips/${name}.wav`, timeline, 0);
  }
});
