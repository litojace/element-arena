/**
 * Takes the cover's and the story's pictures (posters.ts) in the real
 * client, to OUT/posters/, for poster.ts to put the words on.
 *
 *   PW_CHROMIUM=<chrome> npx playwright test \
 *     --config scripts/instagram/update-reel/playwright.config.ts poster.spec.ts
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { step } from "../../app-store/preview/film";
import { openShot } from "./open-shot";
import { OUT, PAGE, PART } from "./plan";
import { POSTERS, pictureOf, posterShot } from "./posters";

/** Drawn at 3x and shown at 2x, which smooths the game's fine edges. */
const SHARP = { ...PAGE, scale: 3 };

for (const poster of POSTERS)
  test(poster.name, async ({ browser }) => {
    test.setTimeout(900_000);
    mkdirSync(`${OUT}/posters`, { recursive: true });
    const { page, tick } = await openShot(browser, posterShot(poster), SHARP);
    try {
      for (let f = 0; f <= poster.frame; f++) {
        await tick(page, f);
        await step(page);
      }
      await page.screenshot({
        path: pictureOf(poster),
        clip: PART,
        animations: "allow",
      });
    } finally {
      await page.context().close();
    }
  });
