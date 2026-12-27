/** PLAY's first open in a browser with nothing cached, as fast as a hand can:
 *  what the story's card shows, and when its ground's file came. */
import { expect, test } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import {
  alreadyTold,
  storyAfter,
  storyIs,
} from "../../tests/visual/story-told";

const OUT = process.env.OUT!;
test.use({
  viewport: { width: 667, height: 375 },
  deviceScaleFactor: 2,
  hasTouch: true,
});
for (const slow of [0, 1500])
  test(`first open, the picture ${slow} ms late`, async ({ page }) => {
    const asked: string[] = [];
    await page.route(/painted\/c1-scene/, async (route) => {
      const from = Date.now();
      await new Promise((r) => setTimeout(r, slow));
      await route.continue();
      asked.push(`asked ${from}, served ${Date.now()}`);
    });
    await skipTour(page);
    await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
    await storyIs(page, storyAfter(0));
    await alreadyTold(page, { premiere: true, quip: true, visited: 1 });
    await openLobby(page);
    const at = Date.now();
    await page.evaluate(() =>
      document.querySelector<HTMLElement>("#lobby-play")!.click(),
    );
    await expect(page.locator(".play-modes")).toBeVisible();
    const drawn = () =>
      page
        .locator(".sw-scenery")
        .first()
        .evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth);
    for (const ms of [0, 400, 2500]) {
      await page.waitForTimeout(Math.max(0, at + ms - Date.now()));
      const ready = await drawn();
      await page.screenshot({ path: `${OUT}/play-late${slow}@${ms}.png` });
      console.log(
        `late ${slow}, ${ms} ms after PLAY: picture ${ready || "NOT there"}`,
      );
    }
    console.log("PLAY at", at, asked.join("; "));
  });
