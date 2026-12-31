// The real title and sign-in screens at the sizes the owner judges, still:
//   LOOK=<folder> [SIZES=844x390,390x844] [CREW=off] npx playwright test \
//     --config scripts/welcome-blender/look/playwright.config.ts --trace off
import { expect, test, type Page } from "@playwright/test";
import { askReducedMotion } from "../../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../../tests/visual/ui-measure";

const folder = process.env.LOOK ?? "test-results/welcome-look";
const SIZES = (
  process.env.SIZES ??
  "667x375,844x390,852x393,390x844,820x1180,1180x820,1440x900"
)
  .split(",")
  .map((size) => size.split("x").map(Number) as [number, number]);
test.use({ isMobile: true, hasTouch: true, deviceScaleFactor: 3 });

async function open(page: Page, screen: "title" | "sign-in") {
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
}

for (const screen of ["title", "sign-in"] as const)
  test(screen, async ({ page }) => {
    await open(page, screen);
    if (screen === "title")
      await expect
        .poll(async () => {
          await page.evaluate(() => (window as any).__sock.fire("connect"));
          return page.locator("#title-start").isEnabled();
        })
        .toBe(true);
    await askReducedMotion(page, true);
    if (process.env.CREW === "off")
      await page.addStyleTag({ content: ".deck-crew{display:none!important}" });
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await setInsets(
        page,
        width === 852 ? ISLAND : { left: 0, right: 0, top: 0, bottom: 0 },
      );
      await expect(page.locator(".welcome-deck[data-whole]")).toBeVisible();
      await page.waitForTimeout(700);
      await page.screenshot({
        path: `${folder}/${screen}-${width}x${height}.png`,
      });
    }
  });
