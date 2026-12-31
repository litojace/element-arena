import type { Page } from "@playwright/test";

const FPS = 30;

/**
 * Holds the page's clock still once the fighters' art has loaded, and gives
 * back the step that moves the fight, and the drawing, one frame on. The page
 * needs `page.clock.install()` before it opens.
 */
export async function onFixedClock(page: Page) {
  const step = async () => {
    await page.evaluate(() => (window as any).__tick());
    await page.clock.runFor(1000 / FPS);
  };
  await step();
  // The art loads in real time.
  await page.waitForTimeout(2500);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  return step;
}
