import { expect, type Locator, type Page } from "@playwright/test";
import { settle } from "./helpers";

// A guest in the Shop, sent to save their account before a purchase
// (apps/client/src/iap/save-account.ts).

/** The account itself is a guest's: the player card offers to save it. */
export const guestAccount = (page: Page) =>
  page.addInitScript(() => {
    (window as any).__accountPatch = { guest: true };
  });

/** Press `save`: the player card, its email box ready to type in. */
export async function openSaveCard(page: Page, save: Locator) {
  await expect(save).toBeInViewport({ ratio: 1 });
  await save.click();
  const card = page.locator(".profile-panel");
  await expect(
    card.locator("[data-profile-save] input[type=email]"),
  ).toBeFocused();
  await settle(page);
  return card;
}

/** ...and once the player closes the card, `place` is there again. */
export async function savesAndComesBack(
  page: Page,
  save: Locator,
  place: Locator,
) {
  const card = await openSaveCard(page, save);
  await card.locator(".ui-close").click();
  await expect(place).toBeVisible();
  await expect(card).toHaveCount(0);
  await settle(page);
}
