/**
 * Renders a 2.0 Reel's sounds with the game's own code (README.md here,
 * ../render-sound.ts): its song for its whole length, and each game sound
 * its hits name, to OUT/sound/. mix.ts puts them together.
 *
 *   REELS=1-roster npx playwright test \
 *     --config scripts/instagram/reels-2-0/playwright.config.ts sound.spec.ts --trace off
 */
import { test } from "@playwright/test";
import { CLIPS, type ClipName } from "../launch-reel/hits";
import { openSoundPage, renderClip, renderSong } from "../render-sound";
import { OUT } from "./plan";
import { REELS } from "./reels";
import { cutsOf, framesOf } from "./timing";

for (const name of process.env.REELS?.split(",") ?? Object.keys(REELS))
  test(name, async ({ page }) => {
    test.setTimeout(600_000);
    const reel = REELS[name];
    await openSoundPage(page);
    // prettier-ignore
    await renderSong(page, `${OUT}/sound/${name}-song.wav`, reel.song.track, reel.song.from, framesOf(cutsOf(reel)));
    const clips = new Set(reel.hits.flatMap((h) => Object.keys(h.sounds)));
    for (const clip of clips as Set<ClipName>)
      await renderClip(page, `${OUT}/sound/${clip}.wav`, CLIPS[clip]);
  });
