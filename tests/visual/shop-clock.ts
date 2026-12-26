import { expect, type Page } from "@playwright/test";
import { SHOP_ARRIVALS } from "../../apps/client/src/shop-arrivals";

/**
 * A fixed time for specs whose screens show the Shop's "New" arrivals
 * (shop-arrivals.ts: an arrival is New for NEW_DAYS from its date, on the
 * server's clock). Noon a day after the newest arrival, so every arrival
 * dated that week is still New and the Today tab's "New in the Shop" row
 * has the most to show. It moves only when SHOP_ARRIVALS changes in code,
 * never with the calendar (issue #1200: on the wall clock the Today tab
 * loses rows as arrivals age, and the Skins grid changes order).
 */
export const SHOP_NEW_TIME =
  Math.max(
    ...Object.values(SHOP_ARRIVALS).map((day) =>
      Date.parse(`${day}T12:00:00Z`),
    ),
  ) + 86_400_000;

/**
 * Fix the server's clock at SHOP_NEW_TIME for this page, before it loads:
 * the harness's fake API then sends it as X-Server-Time (harness/fake-api.ts,
 * window.__serverTime), so serverNow() and isNewArrival() follow it. Only
 * the server clock moves; the page's own clock and timers stay real.
 */
export async function pinShopClock(page: Page, at = SHOP_NEW_TIME) {
  await page.addInitScript((serverTime) => {
    (window as unknown as { __serverTime: number }).__serverTime = serverTime;
  }, at);
}

/**
 * Check that the Shop's Today tab, open on this page, shows "New in the
 * Shop": a pinned page always has arrivals to show (SHOP_NEW_TIME), so a
 * missing row means the pin didn't reach the page and the spec is measuring
 * the calendar's page instead of the pinned one.
 */
export async function expectNewInShop(page: Page) {
  await expect(
    page.locator(".fit-new [data-ui-item]").first(),
    'Today\'s "New in the Shop" is empty: is pinShopClock(page) called before the page opens?',
  ).toBeVisible();
}
