// Opens the real title or sign-in screen in the visual harness, server online.
import { expect, type Page } from "@playwright/test";

export async function openScreen(page: Page, screen: "title" | "sign-in") {
  if (screen === "sign-in")
    await page.route("**/stubs.ts*", async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        "getSession: async () => ({ data: { session } })",
        "getSession: async () => ({ data: { session: null } })",
      );
      await route.fulfill({ response, body });
    });
  await page.addInitScript((title) => {
    (window as any).__showTitle = title;
    localStorage.setItem("ea-graphics", "high");
  }, screen === "title");
  await page.goto("/");
  await expect(
    page.locator(screen === "title" ? "[data-title-card]" : ".auth-panel"),
  ).toBeVisible({ timeout: 60_000 });
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 60_000,
  });
  if (screen === "title")
    await expect
      .poll(async () => {
        await page.evaluate(() => (window as any).__sock.fire("connect"));
        return page.locator("#title-start").isEnabled();
      })
      .toBe(true);
}
