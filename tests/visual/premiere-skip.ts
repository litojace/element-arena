import { expect, type Page } from "@playwright/test";
import { CLICK_AFTER_LIFT_MS } from "../../apps/client/src/story/press-guard";

/** Skip, held until it goes to the title (hold-skip.ts). */
export async function skipFilm(page: Page) {
  const skip = page.locator(".is-premiere .hold-skip");
  await expect(skip).toBeVisible();
  const { x, y, width, height } = (await skip.boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await expect(page.locator(".sp-title")).toBeVisible();
  await page.mouse.up();
  // The click of that lift presses nothing (press-guard.ts): no finger comes
  // down again this soon, but a test's would.
  await page.waitForTimeout(CLICK_AFTER_LIFT_MS + 50);
}
