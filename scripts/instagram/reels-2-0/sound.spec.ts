/**
 * Renders a 2.0 Reel's sounds with the game's own code (README.md here): its
 * song for its whole length, the fights it hears (game-sound.ts), and each
 * moment its hits name, to OUT/sound/. mix.ts puts them together.
 *
 *   REELS=1-roster npx playwright test \
 *     --config scripts/instagram/reels-2-0/playwright.config.ts sound.spec.ts --trace off
 */
import { test } from "@playwright/test";
import { openSoundPage, renderSong } from "../render-sound";
import {
  renderMoment,
  renderPlaza,
  renderScene,
  type MomentName,
} from "./game-sound";
import { PLAZA_SCENES } from "./plaza-scenes";
import { isPlaza } from "./heard";
import { OUT } from "./plan";
import { EDITS } from "./trials";
import { cutsOf, framesOf } from "./timing";

/** Whose first snapshot a moment sounds on, in a Reel that hears no fight. */
const ANY_FIGHT = "roster-hill";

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
    const heard = reel.shots.filter(({ sound }) => sound !== undefined);
    const fights = heard.filter(({ film }) => !isPlaza(film));
    for (const { film } of heard)
      if (isPlaza(film))
        await renderPlaza(page, film, Math.ceil(PLAZA_SCENES[film].seconds));
    for (const { film } of fights)
      await renderScene(page, `${OUT}/sound/${film}.wav`, film);
    const moments = new Set(reel.hits.flatMap((h) => Object.keys(h.sounds)));
    for (const moment of moments as Set<MomentName>)
      // prettier-ignore
      await renderMoment(page, `${OUT}/sound/${moment}.wav`, moment, fights[0]?.film ?? ANY_FIGHT);
  });
