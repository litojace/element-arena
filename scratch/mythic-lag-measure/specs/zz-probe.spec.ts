import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";
const E = process.env;
const VPS: Record<string, any> = {
  pc: { viewport: { width: 3440, height: 1440 }, deviceScaleFactor: 1 },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  phone1: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true },
  phone2: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
  phone3: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
  small3: { viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
};
for (const [name, vp] of Object.entries(VPS))
  test.describe(name, () => {
    test.use(vp);
    test(`probe ${name}`, async ({ page }) => {
      test.setTimeout(300_000);
      await page.addInitScript(() => {
        const w = window as any; w.__draws = [];
        const draw = CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage = function (this: CanvasRenderingContext2D, ...a: any[]) {
          if (w.__log && this.canvas.closest?.(".fighter-rig-stage") && a.length === 9) {
            const m = this.getTransform();
            w.__draws.push({ sw: a[3], sh: a[4], dw: a[7], dh: a[8], k: Math.hypot(m.a, m.b), op: this.globalCompositeOperation, kind: a[0].constructor.name });
          }
          return (draw as any).apply(this, a);
        } as any;
      });
      const skin = E.SKIN ?? "voltkit-goldmend";
      await shopServer(page, { looks: { [skin.split("-")[0]]: { skin, stage: 3 } } } as any);
      await openLobby(page);
      await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 120_000 });
      await page.waitForTimeout(1500);
      const r = await page.evaluate(async () => {
        const w = window as any; w.__draws = []; w.__log = true;
        await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d)));
        w.__log = false;
        const d = w.__draws as any[];
        const c = document.querySelector("#lobby-fighter-art canvas") as HTMLCanvasElement;
        const ratio = d.map((x) => (x.dw * x.k) / x.sw);
        const srcPx = d.reduce((s, x) => s + x.sw * x.sh, 0), dstPx = d.reduce((s, x) => s + x.dw * x.k * x.dh * x.k, 0);
        return { canvas: `${c.width}x${c.height}`, css: `${Math.round(c.getBoundingClientRect().width)}x${Math.round(c.getBoundingClientRect().height)}`, draws: d.length, lighter: d.filter((x) => x.op === "lighter").length, kinds: [...new Set(d.map((x) => x.kind))], texScale: +(d[0].sw / d[0].dw).toFixed(3) + " tex px per world px", drawnOverTexture: [Math.min(...ratio).toFixed(3), Math.max(...ratio).toFixed(3)], srcMpx: +(srcPx / 1e6).toFixed(2), dstMpx: +(dstPx / 1e6).toFixed(2), canvasMpx: +((c.width * c.height) / 1e6).toFixed(2) };
      });
      console.log("PROBE " + name + " " + JSON.stringify(r));
    });
  });
