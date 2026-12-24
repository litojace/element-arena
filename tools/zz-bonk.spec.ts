import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
const OUT = process.env.OUT!;
for (const lang of (process.env.LANGS ?? "en").split(","))
  for (const [w, h] of [[667, 375], [844, 390], [1440, 900]])
    test(`${lang} ${w}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      await skipTour(page);
      await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
      await openLobby(page);
      await page.evaluate(() => void (window as any).__storyComic.open("ch4.morning"));
      const comic = page.locator(".story-comic");
      await comic.locator(".sc-panel.is-shown").first().waitFor({ timeout: 40000 });
      for (let k = 0; k < 40; k++) {
        if ((await comic.getAttribute("data-page")) === "smelled-mochi") break;
        const reply = comic.locator(".sc-reply");
        if (await reply.first().isVisible()) await reply.last().click();
        else if (await comic.locator(".sc-next").isVisible()) await comic.locator(".sc-next").click();
        await page.waitForTimeout(120);
      }
      await page.waitForTimeout(1500);
      for (const at of [500, 1100, 1700]) {
        await page.evaluate((at) => {
          for (const e of document.querySelectorAll(".sc-panel.is-shown .sc-sound"))
            for (const a of e.getAnimations({ subtree: true })) { a.pause(); a.currentTime = at; }
        }, at);
        const a = await comic.locator(".sc-panel.is-shown .sc-sound").first().evaluate((e) => +getComputedStyle(e).opacity);
        await page.screenshot({ path: `${OUT}/${lang}-${w}-${at}-a${a.toFixed(2)}.png` });
      }
      await ctx.close();
    });
