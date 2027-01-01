import { expect, type Page } from "@playwright/test";

/**
 * Signed out, and the guest button makes a pass: from then on the harness's
 * usual session (its Supabase stub is signed in from the start, so it is
 * rewritten as the page loads it). Call it before the page opens.
 */
export const signedOut = (page: Page) =>
  page.route("**/stubs.ts*", async (route) => {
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
/** The guest button, and the age gate answered by a grown-up. */
export async function playAsGuest(page: Page) {
  await expect(page.locator("#guest-form")).toBeVisible();
  await page.locator("#guest-form button[type=submit]").click();
  const age = page.locator("[data-age-gate]");
  await age.locator('[name="month"]').selectOption("6");
  await age.locator('[name="year"]').selectOption("2000");
  await age.locator('button[type="submit"]').click();
}
