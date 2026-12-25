import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
// Named pages at rest: AT="ch4.morning:the-note,ch4.dome:x", LANGS, SIZES, OUT; MS waits (default 6500).
const OUT = process.env.OUT!;
const MSS = (process.env.MS ?? "6500").split(",").map(Number);
for (const at of process.env.AT!.split(","))
  for (const lang of (process.env.LANGS ?? "en").split(","))
    for (const size of (process.env.SIZES ?? "667x375").split(",")) {
      let was = 0;
      const [comicId, pageId] = at.split(":");
      const [w, h] = size.split("x").map(Number);
      test(`${at} ${lang} ${size}`, async ({ browser }) => {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
        const page = await ctx.newPage();
        await skipTour(page);
        await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
        await openLobby(page);
        await page.evaluate((c) => void (window as any).__storyComic.open(c), comicId);
        const comic = page.locator(".story-comic");
        await comic.locator(".sc-panel.is-shown").first().waitFor({ timeout: 40000 });
        for (let k = 0; k < 80; k++) {
          if ((await comic.getAttribute("data-page")) === pageId) break;
          const reply = comic.locator(".sc-reply");
          if (await reply.first().isVisible()) await reply.last().click();
          else if (await comic.locator(".sc-next").isVisible()) await comic.locator(".sc-next").click();
          await page.waitForTimeout(120);
        }
        for (const ms of MSS) { await page.waitForTimeout(ms - was); was = ms; await page.screenshot({ path: `${OUT}/${pageId}-${lang}-${size}-${String(ms).padStart(5, "0")}.png` }); }
        await ctx.close();
      });
    }
