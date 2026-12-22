import { expect, test } from "@playwright/test";
import { openHub, openLobby, openPlayModes, settle, skipTour } from "./helpers";
const OUT = process.env.KEEPER_OUT!;
for (const [lang, w, h] of [["en", 667, 375], ["vi", 667, 375], ["es", 667, 375], ["en", 1440, 900]] as const)
  test(`sheet ${lang} ${w}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: w < 1000, deviceScaleFactor: 2 });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log("ERR", e.message));
    await skipTour(page);
    await page.addInitScript((lang) => { localStorage.setItem("ea-locale", lang); (window as any).__keepers = { friends: ["grumblecrag", "tidewyrm", "gloomshade"], away: ["tidewyrm"] }; }, lang);
    await openLobby(page);
    await page.locator("#hub-den").click();
    await settle(page);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/s-${lang}-${w}.png` });
    await page.locator('[data-den-keeper="tidewyrm"]').click();
    await expect(page.locator(".dk")).toHaveCount(3);
    await page.locator('[data-den-keeper="somnara"]').click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/s2-${lang}-${w}.png` });
    await context.close();
  });
