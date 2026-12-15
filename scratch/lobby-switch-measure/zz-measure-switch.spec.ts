import { expect, test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";

test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });

test("measure lobby champion switch", async ({ page }) => {
  test.setTimeout(600_000);
  await shopServer(page, {
    pets: {
      pets: { shellkin: { adopted: true, trialUsed: true, powerUntil: null } },
      skins: ["pet-shellkin-nebula"],
      active: "shellkin",
      wearing: { shellkin: "pet-shellkin-nebula" },
    },
  });
  await openLobby(page);
  const art = page.locator("#lobby-fighter-art");
  await expect(art).toHaveClass(/is-ready/, { timeout: 60_000 });
  await page.waitForTimeout(3000);
  const cdp = await page.context().newCDPSession(page);
  const rate = Number(process.env.THROTTLE ?? 4);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate });
  await page.evaluate(() => {
    const w = window as any;
    w.__frames = [];
    w.__long = [];
    let last = performance.now();
    const tick = (t: number) => {
      w.__frames.push([t, t - last]);
      last = t;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) w.__long.push([e.startTime, e.duration]);
    }).observe({ type: "longtask", buffered: false });
  });
  const profile = !!process.env.PROFILE;
  if (profile) {
    await cdp.send("Profiler.enable");
    await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
    await cdp.send("Profiler.start");
  }
  const steps = process.env.STEPS ? JSON.parse(process.env.STEPS) : [1, 1, 1, 1, -1, -1, -1, -1, 1, 1, -1, -1];
  const trace = process.env.TRACE;
  const events: any[] = [];
  if (trace) {
    cdp.on("Tracing.dataCollected", (e: any) => events.push(...e.value));
    await cdp.send("Tracing.start", { categories: "devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.stack,blink.user_timing,v8.execute", transferMode: "ReportEvents" });
  }
  const marks: number[] = [];
  for (const s of steps) {
    marks.push(await page.evaluate(() => performance.now()));
    await page.evaluate((s) => (document.querySelector(`[data-lobby-step="${s}"]`) as HTMLElement).click(), s);
    await page.waitForTimeout(2500);
  }
  marks.push(await page.evaluate(() => performance.now()));
  if (trace) {
    const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
    await cdp.send("Tracing.end");
    await done;
    writeFileSync(trace, JSON.stringify(events));
  }
  if (profile) {
    const { profile: p } = await cdp.send("Profiler.stop");
    writeFileSync(process.env.PROFILE!, JSON.stringify(p));
  }
  const { frames, long } = await page.evaluate(() => ({ frames: (window as any).__frames, long: (window as any).__long }));
  const per = marks.slice(0, -1).map((m, i) => {
    const f = frames.filter(([t]: number[]) => t >= m && t < marks[i + 1]).map(([, d]: number[]) => d);
    const l = long.filter(([t]: number[]) => t >= m && t < marks[i + 1]).map(([, d]: number[]) => d);
    return { step: steps[i], maxFrame: Math.round(Math.max(...f)), over50: f.filter((d: number) => d > 50).length, over100: f.filter((d: number) => d > 100).length, tap: l.length ? Math.round(l[0]) : 0, longTasks: l.map(Math.round) };
  });
  console.log(JSON.stringify(per));
  const all = per.flatMap((p) => p.maxFrame);
  const med = (xs: number[]) => xs.slice().sort((a, b) => a - b)[xs.length >> 1];
  console.log("RESULT " + JSON.stringify({ worst: Math.max(...all), medianMax: med(all), over50PerSwitch: +(per.reduce((a, p) => a + p.over50, 0) / per.length).toFixed(1), over100PerSwitch: +(per.reduce((a, p) => a + p.over100, 0) / per.length).toFixed(1), longestTaskMedian: med(per.map((p) => Math.max(0, ...p.longTasks))) }));
});
