/**
 * One filmed fight's own sound, through the game's audio code (game-sound.ts):
 * for a Reel cut outside reels.ts (the Wed 30 Dec ultimates).
 *
 *   SCENES=ult-riptide npx playwright test \
 *     --config scripts/instagram/reels-2-0/playwright.config.ts scene-sound.spec.ts --trace off
 */
import { test } from "@playwright/test";
import { openSoundPage } from "../render-sound";
import { renderScene } from "./game-sound";
import { OUT } from "./plan";

for (const film of process.env.SCENES?.split(",") ?? [])
  test(film, async ({ page }) => {
    test.setTimeout(600_000);
    await openSoundPage(page);
    await renderScene(page, `${OUT}/sound/${film}.wav`, film);
  });
