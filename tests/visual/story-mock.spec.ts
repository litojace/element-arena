// MOCK ONLY (story design, never merged): the four pictures for the owner.
import { test, type Browser } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";

const OUT = process.env.MOCK_OUT ?? "/tmp/claude-0/s/515509143951/scratchpad/mock";
async function phone(browser: Browser, w: number, h: number, lang: string) {
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.addInitScript((lang) => {
    try {
      localStorage.setItem("ea-locale", lang);
    } catch {}
  }, lang);
  await skipTour(page);
  await openLobby(page);
  return { context, page };
}

for (const lang of ["en", "vi"])
  for (const [w, h] of [
    [844, 390],
    [667, 375],
  ])
    test(`comic ${lang} ${w}`, async ({ browser }) => {
      test.setTimeout(240_000);
      const { context, page } = await phone(browser, w, h, lang);
      await page.evaluate(async (lang) => {
        const m = await import("/story-comic.ts");
        await m.showComic(lang as "en" | "vi");
      }, lang);
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/comic-${lang}-${w}.png` });
      await context.close();
    });

import { openPlaza } from "./helpers";
for (const lang of ["en", "vi"])
  test(`gate ${lang}`, async ({ browser }) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.addInitScript((lang) => {
      try {
        localStorage.setItem("ea-locale", lang);
      } catch {}
    }, lang);
    await skipTour(page);
    await openPlaza(page);
    await page.evaluate(() => (window as any).__plazaPosition(1238, 1486));
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}/gate-${lang}-844.png` });
    await context.close();
  });

for (const lang of ["en", "vi"])
  for (const [w, h] of [
    [844, 390],
    [667, 375],
  ])
    test(`region ${lang} ${w}`, async ({ browser }) => {
      test.setTimeout(240_000);
      const context = await browser.newContext({
        viewport: { width: w, height: h },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.addInitScript((lang) => {
        try {
          localStorage.setItem("ea-locale", lang);
        } catch {}
      }, lang);
      await skipTour(page);
      const errors = await openPlaza(page);
      await page.evaluate(async (lang) => {
        const m = await import("/story-region.ts");
        await m.showRegion(lang as "en" | "vi");
      }, lang);
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${OUT}/region-${lang}-${w}.png` });
      if (errors.length) console.log("page errors:", errors.join(" | "));
      await context.close();
    });
