/**
 * Renders the sideways Reel's sounds with the game's own code (README.md
 * here), to OUT/sound/: its song, and the fight's own sounds. mix.ts puts them
 * together.
 *
 *   REEL_OUT=landscape-reel TAKE=<take> npx playwright test \
 *     --config scripts/instagram/landscape-reel/playwright.config.ts sound.spec.ts --trace off
 *
 * (REEL_OUT is where ../reels-2-0/game-sound.ts looks for the match.)
 */
import { test } from "@playwright/test";
import { songFrom } from "../reels-2-0/beats";
import { renderMoment, renderScene } from "../reels-2-0/game-sound";
import { openSoundPage, renderSong } from "../render-sound";
import { matchLog } from "./match-log";
import { OUT } from "./plan";
import { SONG, framesOf } from "./timing";

const take = process.env.TAKE ?? "";

test(`sound ${take}`, async ({ page }) => {
  test.setTimeout(600_000);
  page.on("console", (m) => {
    if (m.type() === "warning") console.log(`${take}: ${m.text()}`);
  });
  await openSoundPage(page);
  const from = songFrom(SONG.track, SONG.hit, SONG.on);
  // prettier-ignore
  await renderSong(page, `${OUT}/sound/${take}-song.wav`, SONG.track, from, framesOf(matchLog(take)));
  await renderScene(page, `${OUT}/sound/${take}-fight.wav`, take);
  await renderMoment(page, `${OUT}/sound/${take}-won.wav`, "won", take);
});
