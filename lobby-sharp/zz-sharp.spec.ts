import { test, type Page, type Browser } from "@playwright/test";
import { openLobby } from "./helpers";
import { shopServer, taking } from "./shop-server";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
const IPAD = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
export const D: any = { ipad13: [1376, 1032, 2, IPAD], ipad11: [1210, 834, 2, IPAD], promax: [956, 440, 3, IPHONE], iphone16: [852, 393, 3, IPHONE], se: [667, 375, 2, IPHONE] };
const OUT = process.env.OUT!; mkdirSync(OUT, { recursive: true });
async function open(browser: Browser, d: string, small = false) {
  const [W, H, dpr, ua] = D[d]; const width = W, height = H; void small;
  const ctx = await browser.newContext({ viewport: { width, height }, screen: { width: W, height: H }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true, userAgent: ua });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "maxTouchPoints", { get: () => 5 });
    const w = window as any; w.__d = {}; const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (this: any, ...a: any[]) { const c = this.canvas, k = c.closest?.(".fighter-rig-stage") && !c.classList.contains("lobby-pet") ? "champ" : c.classList?.contains("lobby-pet") ? "pet" : null;
      if (k && w.__rec) { const s = a[0], m = this.getTransform(), sx = Math.hypot(m.a, m.b); const [sw, dw] = a.length === 9 ? [a[3], a[7]] : a.length === 5 ? [s.width, a[3]] : [s.width, s.width]; if (sw > 12) (w.__d[k] ??= []).push([+(dw * sx / sw).toFixed(3), Math.round(sw * (a.length === 9 ? a[4] : s.height))]); }
      return (draw as any).apply(this, a); } as any;
  });
  await shopServer(page, { looks: process.env.SKIN ? { voltkit: { skin: process.env.SKIN, stage: 3 } } : {}, ...taking("pet-quillpup-dragonling") } as never);
  await openLobby(page); return { ctx, page };
}
const ready = async (page: Page) => { await page.locator("#lobby-fighter-art.is-ready").waitFor({ timeout: 60_000 }); await page.waitForTimeout(2500); };
async function measure(page: Page, d: string, when: string) {
  const r = await page.evaluate(async () => { const w = window as any; w.__d = {}; w.__rec = true; await new Promise((r) => setTimeout(r, 700)); w.__rec = false;
    const med = (l: number[]) => l.sort((a, b) => a - b)[l.length >> 1];
    const f = (sel: string, k: string) => { const c = document.querySelector(sel) as HTMLCanvasElement; if (!c) return null; const b = c.getBoundingClientRect(), x = (w.__d[k] ?? []) as number[][]; const px = Math.max(c.width / b.width, c.height / b.height), st = med(x.map((v) => v[0])) ?? 0; return { canvas: `${c.width}x${c.height}`, pt: `${b.width.toFixed(1)}x${b.height.toFixed(1)}`, pxPerPt: +px.toFixed(2), stretch: st, real: +(px / Math.max(1, st)).toFixed(2), op: getComputedStyle(c).opacity }; };
    return { champ: f("#lobby-fighter-art > canvas", "champ"), pet: f("canvas.lobby-pet", "pet"), dpr: devicePixelRatio }; });
  const line = `${d} | ${when} | champ ${JSON.stringify(r.champ)} | pet ${JSON.stringify(r.pet)}`; console.log(line); appendFileSync(`${OUT}/m.txt`, line + "\n");
}
const only = (process.env.DEV ?? Object.keys(D).join(",")).split(",");
for (const d of only) test(`sharp ${d}`, async ({ browser }) => {
  test.setTimeout(300_000);
  const { ctx, page } = await open(browser, d); await ready(page);
  await measure(page, d, "first load"); await page.evaluate(() => { const w = window as any; w.requestAnimationFrame = () => 0; }); await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/${d}.png` });
  for (const [k, sel] of [["champ", "#lobby-fighter-art > canvas"], ["pet", "canvas.lobby-pet"]]) { const url = await page.evaluate((sel) => { const c = document.querySelector(sel!) as HTMLCanvasElement, b = c.getBoundingClientRect(); return JSON.stringify({ url: c.toDataURL(), b: [b.x, b.y, b.width, b.height], w: c.width, h: c.height }); }, sel); writeFileSync(`${OUT}/${d}-${k}.json`, url); }
  if (!process.env.CASES) { await ctx.close(); return; }
  {
    const [w, h] = D[d];
    await page.setViewportSize({ width: Math.round(w * 0.6), height: h }); await page.waitForTimeout(1500); await measure(page, d, "narrow (Split View)");
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(3000); await measure(page, d, "wide again");
    const g = (v: string) => page.evaluate((v) => { localStorage.setItem("ea-graphics", v); document.dispatchEvent(new Event("ea-graphics-change")); }, v);
    await g("low"); await page.waitForTimeout(2000); await g("high"); await page.waitForTimeout(3500); await measure(page, d, "Low and back");
    await page.setViewportSize({ width: h, height: w }); await page.waitForTimeout(1500); await page.click('[data-hero-step="1"], .lobby-step.is-next, #lobby-next', { timeout: 1500 }).catch(() => {}); await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(4000); await measure(page, d, "turned to portrait and back");
  }
  await ctx.close();
});
