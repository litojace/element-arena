// MOCK ONLY (story design, never merged): the four pictures for the owner.
import { test, type Browser } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
import { assertNoFontFallback } from "./font-fallback";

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
      await assertNoFontFallback(page, `comic ${lang} ${w}`, { root: ".sc-comic" });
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
    await assertNoFontFallback(page, `gate ${lang}`);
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
      await assertNoFontFallback(page, `region ${lang} ${w}`, { root: ".sr-hud" });
      await page.screenshot({ path: `${OUT}/region-${lang}-${w}.png` });
      if (errors.length) console.log("page errors:", errors.join(" | "));
      await context.close();
    });

for (const lang of ["en", "vi"])
  for (const [w, h] of [
    [844, 390],
    [667, 375],
  ])
    test(`map ${lang} ${w}`, async ({ browser }) => {
      test.setTimeout(240_000);
      const { context, page } = await phone(browser, w, h, lang);
      await page.evaluate(async (lang) => {
        const m = await import("/story-map.ts");
        await m.showMap(lang as "en" | "vi");
      }, lang);
      await page.waitForTimeout(500);
      await assertNoFontFallback(page, `map ${lang} ${w}`, { root: ".sm-screen" });
      await page.screenshot({ path: `${OUT}/map-${lang}-${w}.png` });
      await context.close();
    });

// The pictures as they go to the owner: each with a caption under it, in
// the game's own body font, saying what it is. Run after the others:
//   -g "captions"
import { readFileSync, existsSync } from "node:fs";
const CAPTIONS: [string, string, string][] = [
  ["comic-en-844", "01-comic-panel-en", "MOCK 1 · Story design, not in the game · a comic page (chapter 1, panels 2 and 3, English) · champions: the game's rig and mood art · 844×390"],
  ["comic-vi-844", "01-comic-panel-vi", "MOCK 1 · Thiết kế cốt truyện, chưa có trong game · một trang truyện (chương 1, khung 2 và 3, tiếng Việt) · tướng vẽ bằng rig của game · 844×390"],
  ["region-en-844", "02-region-corner-en", "MOCK 2 · Story design, not in the game · a corner of chapter 1's region (Pillarfoot, Stonewool Vale) · the Plaza's art kit, rigs and pet looks · 844×390"],
  ["region-vi-844", "02-region-corner-vi", "MOCK 2 · Thiết kế cốt truyện, chưa có trong game · một góc vùng chương 1 (Thung Lũng Len Đá) · bộ vẽ của Plaza, rig và skin pet · 844×390"],
  ["map-en-844", "03-world-map-en", "MOCK 3 · Story design, not in the game · the world map · the Raids screen's masthead, the Keepers' splash art and roster colours · 844×390"],
  ["map-vi-844", "03-world-map-vi", "MOCK 3 · Thiết kế cốt truyện, chưa có trong game · bản đồ thế giới · khung màn Raid, tranh và màu của bảy boss · 844×390"],
  ["gate-en-844", "04-plaza-gate-en", "MOCK 4 · Story design, not in the game · the Plaza's south gate as the Trailhead · the real Plaza scene, with a sign, a signpost and a spot added · 844×390"],
  ["gate-vi-844", "04-plaza-gate-vi", "MOCK 4 · Thiết kế cốt truyện, chưa có trong game · cổng nam Plaza thành Cổng Lên Đường · cảnh Plaza thật, thêm bảng chữ và cột chỉ đường · 844×390"],
];
test("captions", async ({ browser }) => {
  test.setTimeout(240_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 + 30 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await skipTour(page);
  await openLobby(page);
  for (const [from, to, words] of CAPTIONS) {
    if (!existsSync(`${OUT}/${from}.png`)) throw new Error(`missing ${from}`);
    const src = "data:image/png;base64," + readFileSync(`${OUT}/${from}.png`).toString("base64");
    await page.evaluate(
      async ([src, words, vi]) => {
        document.querySelector("#story-sheet")?.remove();
        const el = document.createElement("div");
        el.id = "story-sheet";
        el.lang = vi ? "vi" : "en";
        el.style.cssText = "position:fixed;inset:0;z-index:999999;background:#0d0d0f;display:grid;grid-template-rows:390px 30px";
        el.innerHTML = `<img src="${src}" style="width:844px;height:390px;display:block"><p style="margin:0;padding:0 10px;display:flex;align-items:center;color:#f4ead5;font:700 11px/1.2 var(--font-body);white-space:nowrap;overflow:hidden"></p>`;
        el.querySelector("p")!.textContent = words;
        document.body.append(el);
        await (el.querySelector("img") as HTMLImageElement).decode();
        await document.fonts.ready;
      },
      [src, words, to.endsWith("-vi")] as const,
    );
    await assertNoFontFallback(page, `caption ${to}`, { root: "#story-sheet" });
    const cut = await page.evaluate(() => {
      const p = document.querySelector("#story-sheet p") as HTMLElement;
      return p.scrollWidth > p.clientWidth;
    });
    if (cut) throw new Error(`caption too long: ${to}`);
    await page.screenshot({ path: `${OUT}/final-${to}.png` });
  }
  await context.close();
});
