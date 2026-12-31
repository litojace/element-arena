// The real title and sign-in screens at the sizes the owner judges, still:
//   LOOK=<folder> [SIZES=844x390,390x844] [CREW=off] npx playwright test \
//     --config scripts/welcome-blender/look/playwright.config.ts --trace off
import { expect, test } from "@playwright/test";
import { askReducedMotion } from "../../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../../tests/visual/ui-measure";
import { openScreen } from "./screens";

const folder = process.env.LOOK ?? "test-results/welcome-look";
const SIZES = (
  process.env.SIZES ??
  "667x375,844x390,852x393,390x844,820x1180,1180x820,1440x900"
)
  .split(",")
  .map((size) => size.split("x").map(Number) as [number, number]);
test.use({ isMobile: true, hasTouch: true, deviceScaleFactor: 3 });

for (const screen of ["title", "sign-in"] as const)
  test(screen, async ({ page }) => {
    await openScreen(page, screen);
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
