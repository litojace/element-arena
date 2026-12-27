// What a frame of a running fight (arena-page.ts) costs on this machine. It
// draws on its CPU, so read two casts beside each other, never as a phone's
// frame rate.
import type { Page } from "@playwright/test";

/** The fight warms up, then it is measured (seconds). */
const WARM = 5,
  SECONDS = 6;

/** Lets the fight run, and answers its frames, times (ms) and draw calls. */
export async function frameCost(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    const scene = w.__game.scene.getScene("arena"),
      update = scene.sys.sceneUpdate.bind(scene),
      gl = w.__game.renderer.gl;
    w.__cost = { update: [], frame: [], draws: 0 };
    let last = performance.now();
    scene.sys.sceneUpdate = (...args: [number, number]) => {
      const from = performance.now();
      update(...args);
      w.__cost.update.push(performance.now() - from);
      // Not the delta the scene is given: the engine smooths that.
      w.__cost.frame.push(from - last);
      last = from;
    };
    for (const name of ["drawArrays", "drawElements"]) {
      const draw = gl[name].bind(gl);
      gl[name] = (...args: unknown[]) => {
        w.__cost.draws++;
        draw(...args);
      };
    }
    const from = performance.now();
    let done = 0;
    setInterval(() => {
      const due = Math.floor(((performance.now() - from) * 30) / 1000);
      done = Math.max(done, due - 10);
      for (; done < due; done++) w.__tick();
    }, 1000 / 30);
  });
  await page.waitForTimeout(WARM * 1000);
  await page.evaluate(() =>
    Object.assign((window as any).__cost, {
      update: [],
      frame: [],
      draws: 0,
    }),
  );
  const client = await page.context().newCDPSession(page);
  await client.send("Performance.enable");
  const script = async () =>
    (await client.send("Performance.getMetrics")).metrics.find(
      ({ name }) => name === "ScriptDuration",
    )!.value;
  const before = await script();
  await page.waitForTimeout(SECONDS * 1000);
  const busy = (await script()) - before;
  const row = await page.evaluate(() => {
    const { update, frame, draws } = (window as any).__cost;
    const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
    const p95 = (v: number[]) =>
      v.toSorted((a, b) => a - b)[Math.floor(v.length * 0.95)];
    return {
      frames: frame.length,
      frame: mean(frame),
      frame95: p95(frame),
      update: mean(update),
      update95: p95(update),
      draws: draws / frame.length,
    };
  });
  return { ...row, scriptPerFrame: (busy * 1000) / row.frames };
}
