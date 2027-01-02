/**
 * The coin packs' App Store review screenshot (docs/coin-packs-owner-steps.md:
 * App Store Connect asks for one with each In-App Purchase): the real Shop,
 * the coin packs' window over the Lobby, in English, at the two iPhone sizes App Store Connect takes.
 * One picture serves all five packs: it shows them all. The packs are on sale
 * in the visual harness only, at the approved US prices (coin-fakes.ts), with
 * the Terms published as on the day; nothing here reaches the game server or
 * a store.
 *
 *   PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
 *     npx playwright test --config scripts/coin-packs/playwright.config.ts --trace off
 *
 * Writes docs/coin-packs/iap-review/coins-iap-plus-<width>x<height>.png: RGB, no
 * alpha, as App Store Connect asks.
 */
import { expect, test } from "@playwright/test";
import { COIN_PACKS } from "../../packages/shared/src/coin-packs";
import { sellCoins, US_PRICES } from "../../tests/visual/coin-fakes";
import { openLobby } from "../../tests/visual/helpers";
import { publishTerms } from "../../tests/visual/license-line";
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
  test(`the coin packs for App Store review at ${pixels(size)}`, async ({
    browser,
  }) => {
    const page = await reviewPhone(browser, size);
    try {
      await player(page);
      await publishTerms(page);
      await sellCoins(page);
      // Today's deal is owned already: the Shop's "−20%" mark, half under the
      // window, would read as a discount on the packs.
      await shopServer(page, {
        balance: 2340,
        owned: ["cindrake-blue-flame"],
      });
      await openLobby(page);
      await setReviewInsets(page, size);
      await page.click("#account-coins-add");
      // Every pack with its price: what the reviewer is asked to look for.
      const packs = page.locator(".coin-pack");
      await expect(packs).toHaveCount(COIN_PACKS.length);
      for (const [i, price] of US_PRICES.entries())
        await expect(packs.nth(i)).toContainText(price);
      await expect(page.locator(".lobby-rail .is-sale")).toHaveCount(0);
      await saveReviewPicture(
        page,
        size,
        `docs/coin-packs/iap-review/coins-iap-plus-${pixels(size)}.png`,
      );
    } finally {
      await page.context().close();
    }
  });
