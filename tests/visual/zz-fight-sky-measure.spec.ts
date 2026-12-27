import { expect, test } from "@playwright/test";
import { openPlaza, settle } from "./helpers";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";

/*
 * MEASUREMENT ONLY, never merged (the issue #1911): what CI's renderer does
 * in the second after a fish is hooked at 1366x1024. Each run reads the
 * canvas as the old test did (800 ms of real time after the fight began)
 * and prints what it saw, when the page's animation frames came, and where
 * the main thread was held. It never fails on what it sees.
 */
const RUNS = 16;
for (let run = 1; run <= RUNS; run++)
  test(`measure the hooked second (${run})`, async ({ browser }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 1366, height: 1024 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await openPlaza(page);
    const phaseIs = (phase: string) =>
      expect
        .poll(() =>
          page.evaluate(() => (window as any).__plaza.fishingMode.phase),
        )
        .toBe(phase);
    await page.evaluate(
      ({ x, y }) => {
        const w = window as any;
        w.__plazaBiteAfter = 600_000;
        w.__plazaBiteHold = true;
        w.__plaza.holdFishLanding(true);
        w.__plazaPosition(x, y);
      },
      PLAZA_SPOTS.find((s) => s.id === "fish")!,
    );
    await page.locator("#pz-interact").click();
    const act = page.locator("#pz-fish-act");
    await act.click();
    await phaseIs("wait");
    // Watch: every animation frame the page gets, every time the main
    // thread was held over 60 ms, every long task, each of the Plaza's
    // drawn frames with the phase it drew.
    await page.evaluate(() => {
      const w = window as any,
        m = (w.__m = {
          raf: [] as number[],
          held: [] as number[][],
          long: [] as number[][],
          drawn: [] as (number | string)[][],
          marks: {} as Record<string, number>,
        });
      const tick = () => {
        m.raf.push(Math.round(performance.now()));
        const d = w.__plaza.health().frames.drawn[0],
          f = w.__plaza.fishingMode;
        if (d !== w.__lastDrawn) {
          w.__lastDrawn = d;
          m.drawn.push([
            Math.round(performance.now()),
            f.phase,
            Math.round((f.fight?.t ?? -1) * 1000),
          ]);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      let last = performance.now();
      setInterval(() => {
        const now = performance.now();
        if (now - last > 60)
          m.held.push([Math.round(last), Math.round(now - last)]);
        last = now;
      }, 10);
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          m.long.push([Math.round(e.startTime), Math.round(e.duration)]);
      }).observe({ entryTypes: ["longtask"] });
    });
    const mark = (name: string) =>
      page.evaluate((name) => {
        (window as any).__m.marks[name] = Math.round(performance.now());
      }, name);
    await page.evaluate(() => {
      (window as any).__m.marks.bite = Math.round(performance.now());
      (window as any).__plazaBiteNow();
    });
    await phaseIs("bite");
    await mark("biteSeen");
    await act.dispatchEvent("pointerdown");
    await mark("hooked");
    await phaseIs("fight");
    await mark("fightSeen");
    await settle(page);
    await mark("settled");
    await page.waitForTimeout(800);
    const seen = await page.evaluate(() => {
      const w = window as any,
        cv = document.getElementById("pz-cv") as HTMLCanvasElement,
        copy = document.createElement("canvas"),
        h = Math.floor(cv.height * 0.3 * 0.72);
      copy.width = cv.width;
      copy.height = h;
      const g = copy.getContext("2d")!;
      g.drawImage(cv, 0, 0);
      const d = g.getImageData(0, 0, cv.width, h).data;
      let n = 0,
        x0 = cv.width,
        x1 = -1,
        y0 = h,
        y1 = -1;
      for (let i = 0; i < d.length; i += 4)
        if (Math.max(d[i], d[i + 1], d[i + 2]) < 40) {
          const x = (i / 4) % cv.width,
            y = Math.floor(i / 4 / cv.width);
          n++;
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
      const m = w.__m,
        from = m.marks.bite - 500,
        health = w.__plaza.health();
      m.marks.read = Math.round(performance.now());
      return {
        dark: n,
        box: n ? [x0, y0, x1, y1] : null,
        fightT: w.__plaza.fishingMode.fight?.t,
        marks: m.marks,
        raf: m.raf.filter((t: number) => t >= from),
        drawn: m.drawn.filter((r: number[]) => r[0] >= from),
        held: m.held.filter((r: number[]) => r[0] + r[1] >= from),
        long: m.long.filter((r: number[]) => r[0] + r[1] >= from),
        frozen: health.frozen,
        cover: health.cover,
        low: health.low,
        frames: health.frames,
      };
    });
    console.log(`MEASURE ${run} ${JSON.stringify(seen)}`);
    await context.close();
  });
