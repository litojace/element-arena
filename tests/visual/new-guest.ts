/** A new guest's way in: the front door, their age, and the warning that the
 *  pass lives on this device only. */
import { expect, type Page } from "@playwright/test";

/** Level 1, with nothing played. */
export const levelOne = (page: Page) =>
  page.addInitScript(() => {
    (window as any).__economyPatch = {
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

/** Signed out, in by the guest button, to the warning on the Lobby. */
export async function newGuest(
  page: Page,
  fresh = false,
  /** Before each press (a clip's reader takes a moment). */
  look: () => Promise<unknown> = async () => {},
) {
  const errors: string[] = [];
  // A brand-new pass (level 1): the Lobby tour is due for it.
  if (fresh) await levelOne(page);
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
  // usual session).
  await page.route("**/stubs.ts*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text())
        .replace(
          "getSession: async () => ({ data: { session } })",
          "getSession: async () => ({ data: { session: w.__signedIn ? session : null } })",
        )
        .replace(
          "signOut: async () => ({}),",
          "signOut: async () => ({}),\n      signInAnonymously: async () => { w.__signedIn = true; return { data: { session }, error: null }; },",
        ),
    });
  });
  await page.goto("/");
  await expect(page.locator("#guest-form")).toBeVisible();
  await look();
  await page.locator("#guest-form button[type=submit]").click();
  const age = page.locator("[data-age-gate]");
  await age.locator('[name="month"]').selectOption("6");
  await age.locator('[name="year"]').selectOption("2000");
  await look();
  await age.locator('button[type="submit"]').click();
  const modal = page.locator(".ui-modal:has([data-ui-confirm-ok])");
  // The warning waits for the Lobby, after the log-in's loading curtain
  // (docs/loading-screens.md): connect, as the game server would.
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__sock.fire("connect"));
        return modal.isVisible();
      },
      { timeout: 30_000, intervals: [500, 1000] },
    )
    .toBe(true);
  // The moment it shows, no curtain is left over or under it.
  expect(await page.locator("#server-startup").count()).toBe(0);
  return { errors, modal };
}
