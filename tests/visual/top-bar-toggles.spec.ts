import { expect, test, type Page } from "@playwright/test";
import { openLobby, openPlaza, settle, skipTour, snap } from "./helpers";

// The top bar's buttons that open a screen close it with a second tap, as
// the rail's icons (Fighters, Shop, Raids…) do: the den icon (its picker),
// the coins (the Shop) and the player card (your card), on the Lobby and,
// for the coins and the card, on the Plaza.

const PHONE = {
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
};

/** Tap `button`: `screen` opens; tap it again: it closes. */
async function opensThenCloses(page: Page, button: string, screen: string) {
  const open = page.locator(`${screen}:not([data-ui-leaving])`);
  await page.click(button);
  await expect(open).toBeVisible({ timeout: 15_000 });
  await settle(page);
  await page.click(button);
  await expect(open).toHaveCount(0);
  await settle(page);
  // And a third tap opens it again.
  await page.click(button);
  await expect(open).toBeVisible({ timeout: 15_000 });
  await settle(page);
  await page.click(button);
  await expect(open).toHaveCount(0);
}

test("on the Lobby a second tap on the den, the coins or the card closes its screen", async ({
  browser,
}, info) => {
  const context = await browser.newContext(PHONE);
  const page = await context.newPage();
  await skipTour(page);
  const errors = await openLobby(page);
  try {
    await opensThenCloses(page, "#hub-den", ".ui-panel#den-picker");
    await opensThenCloses(page, "#account-coins", ".ui-panel.fit-room");
    await opensThenCloses(page, "#account-profile", ".ui-panel.profile-panel");
    await snap(page, info, "lobby-after-toggles");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("the coins switch the Wardrobe to the Shop, and close only the Shop", async ({
  browser,
}) => {
  const context = await browser.newContext(PHONE);
  const page = await context.newPage();
  await skipTour(page);
  const errors = await openLobby(page);
  try {
    const room = page.locator(".ui-panel.fit-room:not([data-ui-leaving])");
    await page.click("#account-coins");
    await expect(room).toHaveAttribute("data-fit-mode", "shop", {
      timeout: 15_000,
    });
    // The Wardrobe, from its own place on the rail (16 Dec).
    await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
    await expect(room).toHaveAttribute("data-fit-mode", "wardrobe");
    // The coins: back to the Shop, still open.
    await page.click("#account-coins");
    await expect(room).toHaveAttribute("data-fit-mode", "shop");
    await settle(page);
    // Again: it closes.
    await page.click("#account-coins");
    await expect(room).toHaveCount(0);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("on the Plaza a second tap on the coins or the card closes its screen", async ({
  browser,
}, info) => {
  const context = await browser.newContext(PHONE);
  const page = await context.newPage();
  await skipTour(page);
  const errors = await openPlaza(page);
  try {
    await opensThenCloses(page, "#account-coins", ".ui-panel.fit-room");
    await opensThenCloses(page, "#account-profile", ".ui-panel.profile-panel");
    await snap(page, info, "plaza-after-toggles");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
