// How fast the Plaza draws on a slow phone, in the harness (LOOK=perf; the
// config here says how to run it): the owner's phone's screen (965×434 at
// 2.8125x), the CPU slowed PERF_CPU times (4 by default), standing in the
// square by day, at Low and at High. Each line: the frames the Plaza drew
// a second, and how much of each second its frames' work took on the main
// thread. The harness draws its canvases on the CPU, so the numbers are
// for comparing two checkouts or two settings, not a phone's own.
// PERF_CROWD=24: with so many other players walking in view.
// PERF_AT=pond: by the pond instead of the square, with every animal that can
// come there: the birds and the corgi round you, the koi, ducks and
// dragonflies beside you.
import { test } from "@playwright/test";
import { CHARACTERS } from "../../packages/shared/src/characters";
import { openPlaza } from "../../tests/visual/helpers";
import { bringCrowd, type Walker } from "./crowd";

const RUN = process.env.LOOK?.split(",").includes("perf");
const CPU = Number(process.env.PERF_CPU ?? 4);
const POND = process.env.PERF_AT === "pond";
const AT = POND ? { x: 2290, y: 1290 } : { x: 1350, y: 1100 };
const SAMPLE_MS = 8000;
const CHAMPIONS = Object.keys(CHARACTERS);
/** Players in rows round you and south of you, each walking a short beat. */
const CROWD: Walker[] = Array.from(
  { length: Number(process.env.PERF_CROWD ?? 0) },
  (_, i) => {
    const x = AT.x - 390 + (i % 8) * 110,
      y = AT.y - 60 + Math.floor(i / 8) * 90;
    return {
      character: CHAMPIONS[i % CHAMPIONS.length],
      name: `Player ${i + 1}`,
      beat: [
        [x, y],
        [x + 60, y + 20],
      ],
    };
  },
);

for (const graphics of ["low", "high"] as const)
  test(`plaza perf ${graphics}`, async ({ browser }) => {
    test.skip(!RUN);
    const ctx = await browser.newContext({
      viewport: { width: 965, height: 434 },
      deviceScaleFactor: 2.8125,
      hasTouch: true,
    });
    const page = await ctx.newPage();
    await page.addInitScript((graphics) => {
      localStorage.setItem("ea-graphics", graphics);
      // Each animation frame's work: summed while sampling.
      const w = window as any;
      w.__work = 0;
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) =>
        raf((t) => {
          const t0 = performance.now();
          cb(t);
          w.__work += performance.now() - t0;
        });
    }, graphics);
    await openPlaza(page);
    await page.evaluate(({ x, y }) => {
      const w = window as any;
      w.__plazaPosition(x, y);
      w.__plaza.place({ x, y, vx: 0, vy: 0 });
    }, AT);
    if (POND)
      await page.evaluate(({ x, y }) => {
        const p = (window as any).__plaza;
        p.animals().pigeons.forEach((b: any, i: number) => {
          Object.assign(b, { x: x - 240 + i * 60, y: y - 130, fly: 0, z: 0 });
          Object.assign(b, { st: "walk", wait: 0, tx: x + 400, ty: y - 130 });
        });
        p.sendPet(x - 300, y - 160, x + 1200, y - 160);
      }, AT);
    if (CROWD.length) {
      await bringCrowd(page, CROWD);
      // Their pictures are painted before anything is counted.
      await page.waitForTimeout(8000);
    }
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
    await page.waitForTimeout(3000);
    const read = () =>
      page.evaluate(() => {
        const w = window as any;
        return {
          drawn: w.__plaza.health().frames.drawn[0] as number,
          work: w.__work as number,
          at: performance.now(),
        };
      });
    const a = await read();
    await page.waitForTimeout(SAMPLE_MS);
    const b = await read();
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    const s = (b.at - a.at) / 1000;
    console.log(
      `plaza-perf ${graphics} cpu ${CPU}x: ${((b.drawn - a.drawn) / s).toFixed(1)} fps drawn, main thread ${((100 * (b.work - a.work)) / (b.at - a.at)).toFixed(0)}% busy in frames`,
    );
    await ctx.close();
  });
