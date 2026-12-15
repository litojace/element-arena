import { expect, test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";
test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
test("heavy lobby switch", async ({ page, browser }) => {
  test.setTimeout(600_000);
  await shopServer(page, {
    looks: { voltkit: { skin: "voltkit-goldmend", stage: 3 }, cindrake: { skin: "cindrake-goldmend", stage: 3 }, tidefin: { skin: "tidefin-moontide", stage: 3 }, auralynx: { skin: "auralynx-goldmend", stage: 3 } },
    pets: { pets: { quillpup: { adopted: true, trialUsed: true, powerUntil: null } }, skins: ["pet-quillpup-voidhowler"], active: "quillpup", wearing: { quillpup: "pet-quillpup-voidhowler" } },
  } as any);
  await openLobby(page);
  const art = page.locator("#lobby-fighter-art");
  await expect(art).toHaveClass(/is-ready/, { timeout: 60_000 });
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => { const w = window as any; w.__f = []; let last = performance.now(); const tick = (t: number) => { w.__f.push([t, t - last]); last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick); w.__lt = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) w.__lt.push([e.startTime, e.duration]); }).observe({ type: "longtask" }); });
  const wait = process.env.NOWAIT ? false : true;
  if (process.env.TRACE) await browser.startTracing(page, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.stack", "v8.execute"] });
  const out: any[] = [];
  // Idle baseline.
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  let m0 = await page.evaluate(() => performance.now()); await page.waitForTimeout(3000); let m1 = await page.evaluate(() => performance.now());
  const span = (a: number, b: number) => page.evaluate(([a, b]) => { const w = window as any; const f = w.__f.filter(([t]: number[]) => t >= a && t < b).map((x: number[]) => x[1]); const l = w.__lt.filter(([t]: number[]) => t >= a && t < b).map((x: number[]) => Math.round(x[1])); const s = f.slice().sort((x: number, y: number) => x - y); return { max: Math.round(Math.max(...f)), p50: Math.round(s[s.length >> 1]), over100: f.filter((d: number) => d > 100).length, long: l }; }, [a, b]);
  out.push({ idle: await span(m0, m1) });
  for (const d of [1, 1, -1, -1, 1, -1]) {
    if (wait) { await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 }); await expect(art).toHaveAttribute("data-prepared", "2", { timeout: 60_000 }); await page.waitForTimeout(500); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); }
    const a = await page.evaluate(() => performance.now());
    await page.evaluate((d) => (document.querySelector(`[data-lobby-step="${d}"]`) as HTMLElement).click(), d);
    await page.waitForTimeout(2500);
    const b = await page.evaluate(() => performance.now());
    out.push({ to: await art.getAttribute("data-preview-champion"), ...(await span(a, b)) });
  }
  if (process.env.TRACE) writeFileSync(process.env.TRACE, (await browser.stopTracing()).toString());
  console.log("HEAVY " + JSON.stringify(out));
});
