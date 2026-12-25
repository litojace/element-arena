/**
 * Renders the launch Reel's sound with the game's own code (README.md here,
 * ../render-sound.ts): the song for the Reel's whole length to OUT/song.wav,
 * and each game sound it keeps (hits.ts), alone, to OUT/clips/. mix.ts puts
 * them together.
 *
 *   PW_CHROMIUM=<chrome> npx playwright test \
 *     --config scripts/instagram/launch-reel/playwright.config.ts sound.spec.ts
 */
import { test } from "@playwright/test";
import { openSoundPage, renderClip, renderSong } from "../render-sound";
import { CLIPS } from "./hits";
import { OUT } from "./plan";
import { SONG_FROM } from "./song";
import { TOTAL_FRAMES } from "./timing";

test("sound", async ({ page }) => {
  test.setTimeout(600_000);
  await openSoundPage(page);
  await renderSong(page, `${OUT}/song.wav`, "pvp", SONG_FROM, TOTAL_FRAMES);
  for (const [name, event] of Object.entries(CLIPS))
    await renderClip(page, `${OUT}/clips/${name}.wav`, event);
});
