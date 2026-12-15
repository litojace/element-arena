import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";
test.use({ viewport: { width: 1280, height: 720 } });
test("pacing at a fast refresh", async ({ page }) => {
  test.setTimeout(300_000);
  const hz = Number(process.env.HZ ?? 164);
  await page.addInitScript((hz) => {
    localStorage.setItem("ea-perf", "1");
    const period = 1000 / hz;
    let queue: [number, FrameRequestCallback][] = [];
    let id = 0;
    const t0 = performance.now();
    const tick = () => {
      const now = performance.now();
      const vsync = t0 + Math.floor((now - t0) / period) * period;
      const run = queue; queue = [];
      for (const [, cb] of run) cb(vsync);
      const next = t0 + (Math.floor((performance.now() - t0) / period) + 1) * period;
      setTimeout(tick, Math.max(0, next - performance.now()));
    };
    setTimeout(tick, period);
    window.requestAnimationFrame = (cb) => { queue.push([++id, cb]); return id; };
    window.cancelAnimationFrame = (x) => { queue = queue.filter(([i]) => i !== x); };
  }, hz);
  await shopServer(page, {});
  await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 60_000 });
  await page.waitForTimeout(4000);
  console.log("LOBBY " + hz + " " + JSON.stringify(await page.locator(".perf-hud pre").textContent()));
  await page.click('#hub-scenes [data-hub-scene="plaza"]');
  await expect(page.locator(".plaza-layer #pz-cv")).toBeVisible();
  await page.waitForTimeout(6000);
  console.log("PLAZA " + hz + " " + JSON.stringify(await page.locator(".perf-hud pre").textContent()));
});
