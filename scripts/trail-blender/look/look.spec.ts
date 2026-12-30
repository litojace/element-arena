// A trail in the real screen at the owner's sizes, at even steps along its
// pan (playwright.config.ts here says how to run it).
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { goToTrail, openWorld } from "../../../tests/visual/story-trails-open";
import { ISLAND, setInsets } from "../../../tests/visual/ui-measure";

const OUT = process.env.OUT ?? "test-results/trail-look";
const CHAPTER = Number(process.env.CHAPTER ?? 1);
/** How many pictures along the pan. */
const STEPS = Number(process.env.STEPS ?? 4);

const SIZES = [
  // The smallest phone the game is checked on.
  { width: 667, height: 375, scale: 2, inset: null },
  // A 3x iPhone with its Dynamic Island.
  { width: 852, height: 393, scale: 3, inset: ISLAND },
  { width: 1650, height: 1050, scale: 1, inset: null },
] as const;

for (const { width, height, scale, inset } of SIZES)
  test.describe(`${width}x${height}`, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor: scale });
    test("the trail along its pan", async ({ page }) => {
      mkdirSync(OUT, { recursive: true });
      await openWorld(page);
      if (inset) await setInsets(page, inset);
      await goToTrail(page, CHAPTER);
      const at = () =>
        page
          .locator(".wt-world")
          .evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41);
      const view = page.locator(".wt-view");
      await view.focus();
      await page.keyboard.press("End");
      const end = await at();
      await page.keyboard.press("Home");
      for (let i = 0; i < STEPS; i++) {
        const to = (end * i) / Math.max(1, STEPS - 1);
        const by = (await at()) - to;
        await view.dispatchEvent("wheel", { deltaX: by, deltaY: 0 });
        await page.waitForTimeout(250);
        await page.screenshot({ path: `${OUT}/${width}-${i + 1}.png` });
      }
    });
  });
