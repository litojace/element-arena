import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
const OUT = process.env.LOOK_OUT!;
for (const id of ["opening","pearls","wreck","roof","slide","ice","reeds","marsh","idol","ending"])
  test(`reduced ${id}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await skipTour(page);
    await page.addInitScript(() => { localStorage.setItem("ea-locale", "vi"); localStorage.setItem("ea-reduce-motion", "on"); });
    await openLobby(page);
    await page.evaluate((id) => { void (window as any).__storyComic.open(id); }, `ch2.${id}`);
    await page.locator(".story-comic").waitFor();
    const next = page.locator(".story-comic .sc-next");
    const replies = page.locator(".story-comic .sc-replies button");
    const shot = (n: string) => page.screenshot({ path: `${OUT}/${id}-${n}.png` });
    test.setTimeout(240_000);
    for (let p = 0; p < 14; p++) {
      await page.waitForTimeout(350);
      if (!(await page.locator(".story-comic:not(.is-closing)").count())) break;
      await shot(`p${String(p).padStart(2, "0")}-a`);
      await page.waitForTimeout(8500);
      await shot(`p${String(p).padStart(2, "0")}-b`);
      if (await replies.first().isVisible()) await replies.nth(0).click();
      else await next.click({ timeout: 2000 }).catch(() => {});
    }
    await ctx.close();
  });
