import { expect, test } from "@playwright/test";

/**
 * What the game itself still answers after a link. Email links that carry
 * their step (`?auth=email-confirmed`, `reset-password`, `email-changed`)
 * open their own page instead (auth/landing.ts, email-links.spec.ts). An
 * expired link that lands on the bare root, because Supabase didn't accept
 * its redirect, still reaches the game with `#error=…`: the game must say
 * the link failed, and tidy the address so a refresh doesn't repeat it.
 */
test.beforeEach(async ({ page }) => {
  await page.route("**/stubs.ts*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()).replace(
        "getSession: async () => ({ data: { session } })",
        "getSession: async () => ({ data: { session: null } })",
      ),
    });
  });
});

test("an expired link on the bare root says so", async ({ page }) => {
  await page.goto(
    "/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired&sb=",
  );
  await expect(page.locator(".auth-panel")).toBeVisible();
  await expect(
    page.getByText("This email link has expired or was already used", {
      exact: false,
    }),
  ).toBeVisible();
  const url = new URL(page.url());
  expect(url.search + url.hash).toBe("");
});

test("a failed Apple sign-in says so", async ({ page }) => {
  await page.goto("/?auth=auth-callback&error=server_error");
  await expect(page.locator(".auth-panel")).toBeVisible();
  await expect(
    page.getByText("Sign-in didn't finish", { exact: false }),
  ).toBeVisible();
  expect(new URL(page.url()).search).toBe("");
});
