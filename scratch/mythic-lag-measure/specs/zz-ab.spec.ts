import { expect, test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";

/**
 * The same frozen frame of the Lobby's stage drawn from live SVG parts
 * (before) and from the parts painted once (after), compared pixel by pixel.
 * Scratch only: needs the __rasters / __freeze hooks (m/apply-real.py).
 */
const E = process.env;
const VP =
  E.VP === "pc"
    ? { viewport: { width: 3440, height: 1440 }, deviceScaleFactor: 1 }
    : E.VP === "desktop"
      ? { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }
      : E.VP === "phone1"
        ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }
        : E.VP === "phone2"
          ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }
          : { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true };
test.use(VP);
test("stage A/B", async ({ page }) => {
  test.setTimeout(600_000);
  const skin = E.SKIN ?? "voltkit-goldmend";
  const champ = skin.split("-")[0];
  await page.addInitScript(() => ((globalThis as any).__off = {}));
  await shopServer(page, { looks: E.NOSKIN || E.PLAIN ? {} : { [champ]: { skin, stage: Number(E.STAGE ?? 3) } }, ...(E.PLAIN ? { cleared: [champ] } : {}) } as any);
  await openLobby(page);
  const art = page.locator("#lobby-fighter-art");
  await expect(art).toHaveClass(/is-ready/, { timeout: 120_000 });
  await page.waitForTimeout(1500);
  const out = E.OUTDIR ?? "/tmp/ab";
  mkdirSync(out, { recursive: true });
  const name = `${E.PLAIN ? champ + "-plain" : E.NOSKIN ? champ + "-own" : skin}-${E.VP ?? "phone3"}`;
  const stats: any[] = [];
  const times = (E.TIMES ?? "0,350,700,1050,1400").split(",").map(Number);
  for (const dt of times) {
    const r = await page.evaluate(async (dt) => {
      const g = globalThis as any;
      const frames = (n: number) => new Promise<void>((done) => { let i = 0; const tick = () => (++i < n ? requestAnimationFrame(tick) : done()); requestAnimationFrame(tick); });
      // Run on to the next moment, then hold the clock there.
      g.__freeze = null;
      const start = g.__clock;
      while (g.__clock - start < dt) await frames(1);
      g.__freeze = g.__clock;
      const canvas = document.querySelector("#lobby-fighter-art canvas") as HTMLCanvasElement;
      const grab = async (svg: boolean) => {
        g.__off = { svg };
        for (const r of g.__rasters ?? []) r.source.image = svg ? r.svg : r.canvas;
        await frames(4);
        const c = document.createElement("canvas");
        c.width = canvas.width; c.height = canvas.height;
        const x = c.getContext("2d", { willReadFrequently: true })!;
        x.drawImage(canvas, 0, 0);
        return { c, d: x.getImageData(0, 0, c.width, c.height).data };
      };
      const a = await grab(true), b = await grab(false), a2 = await grab(true);
      const w = canvas.width, h = canvas.height;
      const diff = document.createElement("canvas"); diff.width = w; diff.height = h;
      const dx = diff.getContext("2d")!; const img = dx.createImageData(w, h);
      const count = (p: Uint8ClampedArray, q: Uint8ClampedArray, paint: boolean) => {
        let over8 = 0, over32 = 0, over64 = 0, max = 0, sum = 0, inked = 0;
        let x0 = w, y0 = h, x1 = 0, y1 = 0;
        for (let i = 0; i < p.length; i += 4) {
          // Compared as seen: premultiplied by alpha (a transparent pixel's colour is nothing).
          let m = 0;
          for (let k = 0; k < 3; k++) m = Math.max(m, Math.abs((p[i + k] * p[i + 3] - q[i + k] * q[i + 3]) / 255));
          m = Math.max(m, Math.abs(p[i + 3] - q[i + 3]));
          if (p[i + 3] > 8 || q[i + 3] > 8) { inked++; const px = (i / 4) % w, py = Math.floor(i / 4 / w); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
          if (m > 8) over8++; if (m > 32) over32++; if (m > 64) over64++;
          max = Math.max(max, m); sum += m;
          if (paint) { const v = Math.min(255, m * 4); img.data[i] = v; img.data[i + 1] = v > 128 ? 255 - v : v; img.data[i + 2] = 40; img.data[i + 3] = 255; }
        }
        return { over8, over32, over64, max: Math.round(max), mean: +(sum / (p.length / 4)).toFixed(3), inked, box: [x0, y0, x1 - x0 + 1, y1 - y0 + 1] };
      };
      const ab = count(a.d, b.d, true);
      const aa = count(a.d, a2.d, false);
      dx.putImageData(img, 0, 0);
      return { w, h, clock: Math.round(g.__clock), ab, sameTwice: aa, before: a.c.toDataURL("image/png"), after: b.c.toDataURL("image/png"), diff: diff.toDataURL("image/png"), parts: (g.__rasters ?? []).length };
    }, dt);
    const tag = `${name}-t${String(stats.length).padStart(2, "0")}`;
    for (const k of ["before", "after", "diff"] as const) writeFileSync(`${out}/${tag}-${k}.png`, Buffer.from((r as any)[k].split(",")[1], "base64"));
    stats.push({ t: r.clock, canvas: `${r.w}x${r.h}`, parts: r.parts, ...r.ab, sameFrameTwice: r.sameTwice.over8 });
  }
  writeFileSync(`${out}/${name}.json`, JSON.stringify(stats, null, 1));
  console.log("AB " + name + " " + JSON.stringify(stats));
});
