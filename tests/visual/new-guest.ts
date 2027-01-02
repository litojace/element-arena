/** A new guest's way in: the front door, their age, and the warning that the
 *  pass lives on this device only. */
import { expect, type Page } from "@playwright/test";

/** Level 1, with nothing played. */
export const levelOne = (page: Page) =>
  page.addInitScript(() => {
    (window as any).__economyPatch = {
      // (Nothing bought or worn; the coins are what the training pays.)
      balance: 100,
      looks: {},
      journey: {
        xp: 0,
        recent: [],
        season: {
          id: "2026-10",
          xp: 0,
          week: "2026-W43",
          goals: {},
          completed: [],
        },
        unlocked: [],
      },
    };
  });

/** Before each press (a clip's reader takes a moment). */
type Look = () => Promise<unknown>;

/** Signed out, on the front door. `enter` goes in by the guest button and
 *  the age question, and connects until `inside`. */
export async function toTheGuestDoor(page: Page, look: Look = async () => {}) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const w = window as any;
    w.__accountPatch = {
      ...w.__accountPatch,
      guest: true,
      displayName: "Guest 7F3A",
    };
  });
  // Signed out, and the guest button makes a guest pass (the harness's
  // usual session), which the device keeps.
  await page.route("**/stubs.ts*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text())
        .replace(
          "getSession: async () => ({ data: { session } })",
          'getSession: async () => ({ data: { session: localStorage.getItem("harness-signed-in") ? session : null } })',
        )
        .replace(
          "signOut: async () => ({}),",
          'signOut: async () => ({}),\n      signInAnonymously: async () => { localStorage.setItem("harness-signed-in", "1"); return { data: { session }, error: null }; },',
        ),
    });
  });
  await page.goto("/");
  await expect(page.locator("#guest-form")).toBeVisible();
  const enter = async (inside: () => Promise<boolean>) => {
    await look();
    await page.locator("#guest-form button[type=submit]").click();
    const age = page.locator("[data-age-gate]");
    await age.locator('[name="month"]').selectOption("6");
    await age.locator('[name="year"]').selectOption("2000");
    await look();
    await age.locator('button[type="submit"]').click();
    // (Connect, as the game server would.)
    await expect
      .poll(
        async () => {
          await page.evaluate(() => (window as any).__sock.fire("connect"));
          return inside();
        },
        { timeout: 30_000, intervals: [500, 1000] },
      )
      .toBe(true);
  };
  return { errors, enter };
}

/** In by the guest button, with no training due, to the warning on the
 *  Lobby. `fresh`: a brand-new pass (level 1), the Lobby tour due for it. */
export async function newGuest(page: Page, fresh = false) {
  if (fresh) await levelOne(page);
  const { errors, enter } = await toTheGuestDoor(page);
  const modal = page.locator(".ui-modal:has([data-ui-confirm-ok])");
  // The warning waits for the Lobby, after the log-in's loading curtain
  // (docs/loading-screens.md).
  await enter(() => modal.isVisible());
  // The moment it shows, no curtain is left over or under it.
  expect(await page.locator("#server-startup").count()).toBe(0);
  return { errors, modal };
}
