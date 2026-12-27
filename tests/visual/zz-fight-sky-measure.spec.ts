import { expect, test } from "@playwright/test";
import { openPlaza, settle } from "./helpers";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";

/*
 * MEASUREMENT ONLY, never merged (the issue #1911), round 2: where CI's
 * frameless gaps fall at 1366x1024. The page's animation frames, the
 * Plaza's drawn frames and the main thread's holds are watched from before
 * fishing starts. Odd runs bite at once, as the test does; even runs leave
 * the line out for 2.5 s first, so a gap that belongs to the wait's start
 * (the close-up's scene being put together) parts from one that belongs to
 * the bite and the hook. It never fails on what it sees.
 */
const RUNS = 16;
for (let run = 1; run <= RUNS; run++)
  test(`measure the frames round a bite (${run})`, async ({ browser }) => {
    test.setTimeout(180_000);
    const lineOut = run % 2 === 0 ? 2500 : 0;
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
        const m = (w.__m = {
          raf: [] as number[],
          held: [] as number[][],
          long: [] as number[][],
          phases: [] as (number | string)[][],
          drawn: [] as number[],
          marks: {} as Record<string, number>,
        });
        let lastDrawn = -1,
          lastPhase = "";
        const tick = () => {
          const now = Math.round(performance.now());
          m.raf.push(now);
          const d = w.__plaza.health().frames.drawn[0],
            phase = w.__plaza.fishingMode.phase;
          if (d !== lastDrawn) {
            lastDrawn = d;
            m.drawn.push(now);
            if (phase !== lastPhase) m.phases.push([now, (lastPhase = phase)]);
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
      },
      PLAZA_SPOTS.find((s) => s.id === "fish")!,
    );
    const mark = (name: string) =>
      page.evaluate((name) => {
        (window as any).__m.marks[name] = Math.round(performance.now());
      }, name);
    // A second of the Plaza alone first: its own pace on this runner.
    await page.waitForTimeout(1000);
    await mark("enter");
    await page.locator("#pz-interact").click();
    const act = page.locator("#pz-fish-act");
    await act.click();
    await mark("cast");
    await phaseIs("wait");
    await mark("waitSeen");
    if (lineOut) await page.waitForTimeout(lineOut);
    await page.evaluate(() => {
      (window as any).__m.marks.bite = Math.round(performance.now());
      (window as any).__plazaBiteNow();
    });
    await phaseIs("bite");
    await act.dispatchEvent("pointerdown");
    await mark("hooked");
    await phaseIs("fight");
    await settle(page);
    await page.waitForTimeout(800);
    await mark("readStarts");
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
      let n = 0;
      for (let i = 0; i < d.length; i += 4)
        if (Math.max(d[i], d[i + 1], d[i + 2]) < 40) n++;
      const m = w.__m;
      m.marks.readEnds = Math.round(performance.now());
      return { dark: n, fightT: w.__plaza.fishingMode.fight?.t, ...m };
    });
    // Two seconds of the close-up after it: its own pace.
    await page.waitForTimeout(2000);
    const after = await page.evaluate(() => {
      const m = (window as any).__m;
      return { end: Math.round(performance.now()), drawn: m.drawn };
    });
    const b = seen.marks.bite,
      gaps = (times: number[], over: number) =>
        times
          .slice(1)
          .map((t, i) => [times[i] - b, t - times[i]])
          .filter(([, g]) => g > over);
    console.log(
      `MEASURE2 ${run} ${JSON.stringify({
        lineOut,
        dark: seen.dark,
        fightT: seen.fightT,
        marks: Object.fromEntries(
          Object.entries(seen.marks).map(([k, v]) => [k, (v as number) - b]),
        ),
        phases: seen.phases.map(([t, p]: any) => [t - b, p]),
        frames: after.drawn.length,
        from: after.drawn[0] - b,
        to: after.end - b,
        gapsOver120: gaps(after.drawn, 120),
        held: seen.held.map(([t, d]: number[]) => [t - b, d]),
        long: seen.long.map(([t, d]: number[]) => [t - b, d]),
      })}`,
    );
    await context.close();
  });
