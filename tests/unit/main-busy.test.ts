import { expect, it } from "vitest";
import type { LongFrame } from "../../apps/client/src/perf/long-frames";
import { mainBusy, mainBusyLine } from "../../apps/client/src/perf/main-busy";

/** Long frames of `ms` each, back to back over two seconds, with `js` ms of
 *  script and `render` ms of rendering at the end of each. */
function frames(ms: number, js: number, render: number): LongFrame[] {
  const out: LongFrame[] = [];
  for (let t = 1000; t + ms <= 3000; t += ms)
    out.push({
      startTime: t,
      duration: ms,
      blockingDuration: 0,
      styleAndLayoutStart: render ? t + ms - render : 0,
      scripts: [{ startTime: t, duration: js, invokerType: "user-callback" }],
    });
  return out;
}

it("reads a main thread busy with our script", () => {
  // 50 ms frames, 40 of them script, 8 rendering: CPU-bound.
  const b = mainBusy(frames(50, 40, 8), 3000);
  expect(b.perSecond).toBe(20);
  expect(b.busy).toBeCloseTo(1, 2);
  expect(b.script).toBeCloseTo(0.8, 2);
  expect(b.render).toBeCloseTo(0.16, 2);
  expect(mainBusyLine(b)).toBe("long frames 100% (js 80%, render 16%)");
});

it("reads a free main thread as free, and forgets old frames", () => {
  // No long frames: the pace is set elsewhere (the GPU).
  expect(mainBusyLine(mainBusy([], 3000))).toBe(
    "long frames 0% (js 0%, render 0%)",
  );
  // Long frames that ended over two seconds ago don't count.
  expect(mainBusy(frames(50, 40, 8), 6000).busy).toBe(0);
});

it("reads the game's own drawing in an animation callback as script, not render", () => {
  // As Chrome reports 120 ms of work in requestAnimationFrame (measured):
  // rendering "starts" with the callback, but no style or layout ran.
  const frame = {
    startTime: 2000,
    duration: 123,
    renderStart: 2003,
    blockingDuration: 0,
    styleAndLayoutStart: 0,
    scripts: [{ startTime: 2003, duration: 120, invokerType: "user-callback" }],
  };
  const b = mainBusy([frame], 3000);
  expect(b.script).toBeCloseTo(0.06, 3);
  expect(b.render).toBe(0);
});
