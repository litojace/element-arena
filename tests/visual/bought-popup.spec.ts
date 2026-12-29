import { expect, test } from "@playwright/test";
import { buy, KINDS, openRich } from "./bought-kinds";
import { snap } from "./helpers";

for (const kind of KINDS)
  test(`shot ${kind.name}`, async ({ browser }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await openRich(page, kind, { lang: "vi" });
    page.setDefaultTimeout(20_000);
    const popup = await buy(page, kind);
    const live = popup.locator(".shop-live-stage");
    if (await live.count())
      await expect(live).toHaveClass(/is-ready|is-frame/, { timeout: 60_000 });
    if (kind.name === "entrance" || kind.name === "victory")
      for (const i of [1, 2, 3, 4, 5]) {
        await page.locator(".bought-stage").screenshot({
          path: `${process.env.VISUAL_SHOTS}/f-${kind.name}-${i}.png`,
        });
        await page.waitForTimeout(500);
      }
    await page.waitForTimeout(2500);
    await snap(page, info, `bought-${kind.name}`);
    await context.close();
  });
