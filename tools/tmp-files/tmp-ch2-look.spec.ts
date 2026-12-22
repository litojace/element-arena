import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
const OUT = process.env.LOOK_OUT!;
const ID = process.env.LOOK_ID ?? "ch2.opening";
for (const [w, h, phone, island] of [
  [667, 375, true, false],
  [844, 390, true, false],
  [852, 393, true, true],
  [1440, 900, false, false],
] as const)
  for (const lang of w === 667 ? ["en", "vi", "es", "ja", "ko", "zh-Hans"] : ["en"])
    test(`${w}x${h} ${lang}`, async ({ browser }) => {
      const ctx = await browser.newContext({
        viewport: { width: w, height: h },
        isMobile: phone,
        hasTouch: phone,
        deviceScaleFactor: 2,
      });
      const page = await ctx.newPage();
      await skipTour(page);
      await page.addInitScript(
        (l) => localStorage.setItem("ea-locale", l),
        lang,
      );
      await openLobby(page);
      if (island) await setInsets(page, ISLAND);
      await page.evaluate((id) => {
        void (window as any).__storyComic.open(id);
      }, ID);
      await page.locator(".story-comic").waitFor();
      const next = page.locator(".story-comic .sc-next");
      const replies = page.locator(".story-comic .sc-replies button");
      for (let p = 0; p < 20; p++) {
        await page.waitForTimeout(700);
        const asking = await replies.first().isVisible();
        if (asking) await page.waitForTimeout(4500);
        const ok = await (
          asking ? page.locator(".story-comic .sc-pages") : next
        )
          .click({ timeout: 1500 })
          .then(
            () => true,
            () => false,
          );
        if (!ok) break;
        await page.waitForTimeout(500);
        await page.screenshot({
          path: `${OUT}/${w}-${lang}-p${String(p).padStart(2, "0")}.png`,
        });
        if (await replies.first().isVisible())
          await replies.nth(Number(process.env.REPLY ?? 1)).click();
        else await next.click();
      }
      await ctx.close();
    });
