import { test } from "@playwright/test";
import { openComic, openOver, showWholePage } from "./comic-reading";
import { bubbleProblems } from "./comic-bubble-problems";
import { ISLAND } from "./ui-measure";
const ALL = (process.env.COMICS ?? "ch1.opening,ch1.planA,ch1.planB,ch1.sprout,ch1.planC,ch1.acorn,ch1.coach,ch1.rump,ch1.rumpWon,ch1.canyon,ch1.askWhy,ch1.knock,ch1.knockWon,ch1.goAway,ch1.goodWhile,ch1.oneNight").split(",");
const NUDGES = (process.env.NUDGES ?? "0").split(",").map(Number);
const LANGS = (process.env.LANGS ?? "vi,es,en,ja,ko,zh-Hans").split(",");
const SIZES: any = { small: { width: 667, height: 375, phone: true }, desktop: { width: 1440, height: 900, phone: false }, island: { width: 852, height: 393, phone: true, inset: ISLAND } };
for (const lang of LANGS) for (const [name, size] of Object.entries(SIZES)) for (const n of NUDGES)
  test(`${lang} ${name} ${n}`, async ({ browser }) => {
    test.setTimeout(900_000);
    const wrap = { newContext: async (o: any) => { const c = await browser.newContext({ ...o }); await c.addInitScript((n) => { const m = CanvasRenderingContext2D.prototype.measureText; CanvasRenderingContext2D.prototype.measureText = function (t: string) { const r = m.call(this, t); return new Proxy(r, { get: (o, k) => (k === "width" ? o.width * (1 + n / 100) : (o as any)[k]) }) as any; }; }, n); return c; } } as any;
    const { context, page } = await openComic(wrap, ALL[0], lang as any, size as any);
    let pages = 0;
    for (const [i, id] of ALL.entries()) {
      if (i) await openOver(page, id);
      const comic = page.locator(".story-comic:not(.is-closing)");
      for (;;) {
        await showWholePage(page);
        const at = await comic.getAttribute("data-page");
        pages++;
        for (const p of await bubbleProblems(page)) console.log("BAD", lang, name, n, id, at, p);
        if (id === "ch1.planC" && at === "top" && lang === "vi") {
          const d = await page.evaluate(() => { const w = document.querySelector(".story-comic .sc-page.is-current .sc-words")!; const st = getComputedStyle(w); const pen = document.createElement("canvas").getContext("2d")!; pen.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; return { ua: navigator.userAgent, font: pen.font, widths: [...w.children].map((l) => [l.textContent, pen.measureText(l.textContent!).width, l.getBoundingClientRect().width]), tail: document.querySelector(".story-comic .sc-page.is-current .sc-tail")?.getAttribute("d") }; });
          console.log("PLANC", name, JSON.stringify(d));
          if (name === "island") console.log("PNG", (await page.screenshot({ type: "jpeg", quality: 70 })).toString("base64"));
        }
        const reply = page.locator(".story-comic .sc-reply:visible");
        const go = (await reply.count()) ? reply.first() : page.locator(".story-comic .sc-next");
        let gone = false;
        for (let k = 0; k < 4 && !gone; k++) { await go.click({ timeout: 5000 }).catch(() => {}); await page.waitForTimeout(150); gone = !(await comic.count()) || (await comic.getAttribute("data-page").catch(() => null)) !== at; }
        if (!(await comic.count())) break;
        if (!gone) { console.log("STUCK", lang, name, n, id, at); break; }
      }
      await page.evaluate(() => (window as any).__comicDone);
    }
    console.log("DONE", lang, name, n, pages);
    await context.close();
  });
