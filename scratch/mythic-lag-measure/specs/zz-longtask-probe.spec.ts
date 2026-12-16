import { expect, test } from "@playwright/test";
import { openHub } from "./helpers";
// SCRATCH: main-thread long tasks in the Lobby's first seconds (PerformanceObserver "longtask"), CPU slowed RATE times.
test("lobby long tasks", async ({ browser }) => {
  test.setTimeout(240_000);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true });
  const page = await context.newPage();
  await page.addInitScript(() => {
    const w = window as any;
    w.__long = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) w.__long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ["longtask"] });
  });
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.RATE ?? 4) });
  await openHub(page);
  const shown = await page.evaluate(() => Math.round(performance.now()));
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 120_000 });
  const ready = await page.evaluate(() => Math.round(performance.now()));
  await page.waitForTimeout(8000);
  const r = await page.evaluate(() => ({ long: (window as any).__long, prepared: document.querySelector("#lobby-fighter-art")?.getAttribute("data-prepared") }));
  const after = (r.long as number[][]).filter(([t]) => t >= shown);
  const sum = (a: number[][]) => a.reduce((s, [, d]) => s + d, 0);
  console.log("LONG", JSON.stringify({ shown, ready, prepared: r.prepared, afterHub: { n: after.length, total: sum(after), max: Math.max(0, ...after.map(([, d]) => d)) }, afterReady: (() => { const a = after.filter(([t]) => t >= ready); return { n: a.length, total: sum(a), max: Math.max(0, ...a.map(([, d]) => d)), list: a.slice(0, 40) }; })() }));
  await context.close();
});
