/**
 * Renders a 2.0 Reel's sounds with the game's own code (README.md here): its
 * song for its whole length, the fights it hears (game-sound.ts), and each
 * moment its hits name, to OUT/sound/. mix.ts puts them together.
 *
 *   REELS=1-roster npx playwright test \
 *     --config scripts/instagram/reels-2-0/playwright.config.ts sound.spec.ts --trace off
 */
import { test } from "@playwright/test";
import { existsSync } from "node:fs";
import { openSoundPage, renderSong } from "../render-sound";
import { renderMoment, renderScene, type MomentName } from "./game-sound";
import { OUT } from "./plan";
import { EDITS } from "./trials";
import { cutsOf, framesOf } from "./timing";

for (const name of process.env.REELS?.split(",") ?? Object.keys(EDITS))
  test(name, async ({ page }) => {
    test.setTimeout(600_000);
    const reel = EDITS[name];
    page.on("console", (m) => {
      if (m.type() === "warning") console.log(`${name}: ${m.text()}`);
    });
    await openSoundPage(page);
    // prettier-ignore
    await renderSong(page, `${OUT}/sound/${name}-song.wav`, reel.song.track, reel.song.from, framesOf(cutsOf(reel)));
    const heard = reel.shots.filter((s) => s.sound !== undefined);
    for (const { film } of heard)
      // A Plaza take is heard through Orb Ball's own sound
      // (scripts/game-sfx/pitch.spec.ts, from what plaza.spec.ts kept).
      if (!existsSync(`${OUT}/sound/${film}-told.json`))
        await renderScene(page, `${OUT}/sound/${film}.wav`, film);
    const moments = new Set(reel.hits.flatMap((h) => Object.keys(h.sounds)));
    for (const moment of moments as Set<MomentName>)
      // prettier-ignore
      await renderMoment(page, `${OUT}/sound/${moment}.wav`, moment, heard[0].film);
  });
