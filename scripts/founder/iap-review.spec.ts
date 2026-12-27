/**
 * The Founder pack's App Store review screenshot (docs/founder-pack.md,
 * "Create the product": App Store Connect asks for one In-App Purchase
 * review screenshot): the real Shop, Today tab, with the Founder card, in
 * English, at the two iPhone sizes App Store Connect takes. The pack is on
 * in the visual harness only (window.__founder), with the store's price
 * faked as $9.99; nothing here reaches the game server or a store.
 *
 *   PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
 *     npx playwright test --config scripts/founder/playwright.config.ts \
 *     scripts/founder/iap-review.spec.ts --trace off
 *
 * Writes docs/founder/iap-review/founder-iap-<width>x<height>.png: RGB, no
 * alpha, as App Store Connect asks.
 */
import { expect, test } from "@playwright/test";
import { openLobby } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import {
  REVIEW_SIZES,
  pixels,
  reviewPhone,
  saveReviewPicture,
  setReviewInsets,
} from "../app-store/iap-review";
import { player } from "../app-store/scenes";

for (const size of REVIEW_SIZES)
  test(`the Founder card for App Store review at ${pixels(size)}`, async ({
    browser,
  }) => {
    const page = await reviewPhone(browser, size);
    try {
      await player(page);
      await page.addInitScript(() => {
        const w = window as any;
        w.__storeFake = {
          prices: async (ids: string[]) =>
            Object.fromEntries(ids.map((id) => [id, "$9.99"])),
          buy: async () => ({ kind: "cancelled" }),
          restore: async () => [],
          unfinished: async () => [],
          finish: async () => {},
          onUpdate: () => {},
        };
        w.__founder = {
          enabled: true,
          owned: false,
          canBuy: true,
          accountToken: "6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b",
        };
      });
      await shopServer(page, { balance: 2340 });
      await openLobby(page);
      await setReviewInsets(page, size);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      const card = page.locator(".founder-card");
      await expect(card).toBeVisible();
      await expect(card.locator("[data-founder-buy]")).toContainText("$9.99");
      // The shine has passed: the card at rest.
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter(
              (a) => (a as CSSAnimation).animationName === "founder-shine",
            )
            .map((a) => a.finished),
        ),
      );
      await saveReviewPicture(
        page,
        size,
        `docs/founder/iap-review/founder-iap-${pixels(size)}.png`,
      );
    } finally {
      await page.context().close();
    }
  });
