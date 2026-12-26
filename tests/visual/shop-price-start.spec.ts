import { expect, test, type Page } from "@playwright/test";
import { openLobby, snap } from "./helpers";
import { shopServer } from "./shop-server";

// The day the new prices start (docs/coin-packs.md), seen from an open Shop:
// the old price before it, the new one from that moment with no reload, and a
// purchase begun at the old price refused, then offered at the new one. What
// is really charged: tests/integration/shop-price-start.test.ts.
const CHANGED = "That price has changed. Have another look before you buy.";
/** Today's deal in the harness: a Rare skin, 20% off 1,500, then off 1,700. */
const BEFORE = "1,200";
const AFTER = "1,360";
const deal = (page: Page) => page.locator(".fit-deal");
const shopIn = (page: Page, change: Record<string, unknown>) =>
  page.evaluate((c) => Object.assign((window as any).__shop, c), change);
const bought = (page: Page) =>
  page.evaluate(() =>
    ((window as any).__shop.calls as unknown[][]).filter((c) => c[0] === "buy"),
  );
const buy = async (page: Page, price: string) => {
  await page.click("[data-fit-buy]");
  const modal = page.locator(".ui-modal");
  await expect(modal.locator("dd").nth(0)).toContainText(price);
  await page.click("[data-ui-confirm-ok]");
};

test.use({ viewport: { width: 667, height: 375 } });

test.beforeEach(async ({ page }) => {
  await shopServer(page, { newPricesFrom: null, cost: 1360 });
  await openLobby(page);
  await page.click("#account-coins");
  await expect(deal(page)).toContainText(BEFORE);
  await deal(page).click();
});

test("a purchase begun at the old price is refused, and the Shop shows the new one", async ({
  page,
}, info) => {
  await snap(page, info, "price-start-before");
  await shopIn(page, {
    newPricesFrom: "2026-01-01T00:00:00.000Z",
    refuse: CHANGED,
  });
  await buy(page, BEFORE);
  await expect(page.locator("#toast")).toHaveText(CHANGED);
  await expect(deal(page)).toContainText(AFTER);
  await expect(page.locator("[data-fit-buy]")).toContainText(AFTER);
  await snap(page, info, "price-start-refused");
  await buy(page, AFTER);
  await expect(page.locator("#toast")).toContainText("Blue Flame is yours");
  expect(await bought(page)).toEqual([
    ["buy", "cindrake-blue-flame", 1200],
    ["buy", "cindrake-blue-flame", 1360],
  ]);
});

test("an open Shop turns to the new prices at the moment they start", async ({
  page,
}) => {
  // The Shop learns the moment with its next answer: here, a refused buy.
  const start = await page.evaluate(() => Date.now() + 8_000);
  await shopIn(page, {
    newPricesFrom: new Date(start).toISOString(),
    refuse: "Not now.",
  });
  await buy(page, BEFORE);
  await expect(page.locator("#toast")).toHaveText("Not now.");
  const turned = await page.evaluate(
    (after) =>
      new Promise<number>((resolve) => {
        const look = () =>
          document.querySelector(".fit-deal")?.textContent?.includes(after)
            ? resolve(Date.now())
            : setTimeout(look, 50);
        look();
      }),
    AFTER,
  );
  // At the moment itself: not before, and not with the Shop's half-minute
  // redraw, up to 30 seconds late.
  expect(turned).toBeGreaterThanOrEqual(start);
  expect(turned - start).toBeLessThan(5_000);
});
