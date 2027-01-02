import { expect, type Page } from "@playwright/test";

/** The real front door in `lang`, past the curtain. */
export async function open(
  page: Page,
  screen: "title" | "sign-in",
  lang: string,
) {
  if (screen === "sign-in")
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
  await page.addInitScript(
    ({ title, id }) => {
      (window as any).__showTitle = title;
      localStorage.setItem("ea-graphics", "high");
      localStorage.setItem("ea-locale", id);
    },
    { title: screen === "title", id: lang },
  );
  await page.goto("/");
  await expect(
    page.locator(screen === "title" ? "[data-title-card]" : ".auth-panel"),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 60_000,
  });
}

/** The title screen's server answers: TAP TO START. */
export async function connected(page: Page) {
  await expect
    .poll(async () => {
      await page.evaluate(() => (window as any).__sock.fire("connect"));
      return page.locator("#title-start").isEnabled();
    })
    .toBe(true);
}
