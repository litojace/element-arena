import { test } from "@playwright/test";
import { openPlaza } from "./helpers";
test.use({ viewport: { width: 1651, height: 1047 } });
test("plaza probe", async ({ page }) => {
  test.setTimeout(300_000);
  await page.addInitScript(() => {
    const w = window as any; w.__di = { n: 0, ms: 0, scaleSum: 0 };
    const di = CanvasRenderingContext2D.prototype.drawImage;
    (CanvasRenderingContext2D.prototype as any).drawImage = function (...a: any[]) {
      if (this.canvas?.id !== "pz-cv" || !w.__probe) return di.apply(this, a as any);
      const t = performance.now(); di.apply(this, a as any); w.__di.ms += performance.now() - t; w.__di.n++;
      const m = this.getTransform(); w.__di.scaleSum += Math.hypot(m.a, m.b);
      if (w.__noSmooth) this.imageSmoothingEnabled = false;
    };
  });
  await openPlaza(page);
  await page.waitForTimeout(3000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  for (const mode of ["smooth", "nosmooth"]) {
    const r = await page.evaluate(async (mode) => {
      const w = window as any; w.__noSmooth = mode === "nosmooth"; w.__di = { n: 0, ms: 0, scaleSum: 0 }; w.__probe = true;
      const c = document.getElementById("pz-cv") as HTMLCanvasElement;
      const f: number[] = []; let last = performance.now();
      await new Promise<void>((res) => { const tick = (n: number) => { f.push(n - last); last = n; if (f.length < 60) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
      w.__probe = false; f.sort((a, b) => a - b);
      return { mode, canvas: `${c.width}x${c.height}`, frameP50: Math.round(f[30]), drawImagePerFrame: Math.round(w.__di.n / 60), drawImageMsPerFrame: +(w.__di.ms / 60).toFixed(1), meanScale: +(w.__di.scaleSum / w.__di.n).toFixed(2) };
    }, mode);
    console.log("PROBE " + JSON.stringify(r));
  }
});
