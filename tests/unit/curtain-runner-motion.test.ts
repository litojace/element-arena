import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  runnerArrive,
  runnerBar,
  runnerFinish,
  runnerShown,
  runnerTo,
} from "../../apps/client/src/curtain/runner-motion";

// The driver in a page of its own: frames run by hand, with the times a
// browser gives them.
let frames: ((now: number) => void)[] = [];
let clock = 1000;
const g = globalThis as Record<string, unknown>;
const saved = {
  raf: g.requestAnimationFrame,
  caf: g.cancelAnimationFrame,
  document: g.document,
};
function element(width: number, height: number) {
  return {
    clientWidth: width,
    offsetHeight: height,
    isConnected: true,
    style: { setProperty() {} },
    classList: { toggle() {} },
  } as unknown as HTMLElement;
}
/** Draws one frame stamped `at` (ms). */
function frame(at: number) {
  const due = frames;
  frames = [];
  for (const run of due) run(at);
}

describe("the runner's driver (curtain/runner-motion.ts)", () => {
  beforeEach(() => {
    frames = [];
    g.requestAnimationFrame = (run: (now: number) => void) => {
      frames.push(run);
      return frames.length;
    };
    g.cancelAnimationFrame = () => {
      frames = [];
    };
    g.document = { documentElement: { dataset: {} } };
  });
  afterEach(() => {
    g.requestAnimationFrame = saved.raf;
    g.cancelAnimationFrame = saved.caf;
    g.document = saved.document;
  });

  // A frame's time is when the frame began, so the first one after a call
  // made mid-frame is stamped earlier than the call. The driver read that
  // as a step of no time, found the runner at rest and stopped: on a busy
  // phone it then stood at 94% while the curtain faded (17 Dec).
  it("keeps going when its first frame is stamped before it was asked", () => {
    runnerBar(element(426, 120), element(120, 120), 0.0851);
    runnerTo(0.04);
    clock = performance.now();
    runnerTo(0.94);
    // The first frame began 5 ms before the call.
    frame(clock - 5);
    expect(frames.length).toBe(1);
    for (let i = 1; i <= 240; i++) frame(clock + i * (1000 / 60));
    expect(runnerShown()).toBe(0.94);
    // The curtain lifts: the bar's end, from a call made mid-frame again.
    const now = clock + 240 * (1000 / 60);
    runnerTo(1);
    runnerFinish(350);
    frame(now - 3);
    for (let i = 1; i <= 30; i++) frame(now + i * (1000 / 60));
    expect(runnerShown()).toBe(1);
  });

  // The curtain fades on a timer, the runner moves on frames: a page too
  // busy to draw a frame in the beat between them (the Lobby being built)
  // faded the curtain with the runner still short of the bar's end, and its
  // first frame after, a step of no time, left it there (the issue #1539,
  // 22 Dec). The fade puts it there itself.
  it("is at the bar's value when the curtain fades, though no frame was drawn", () => {
    const meter = element(426, 120);
    runnerBar(meter, element(120, 120), 0.0851);
    runnerTo(0.04);
    runnerTo(0.78);
    clock = performance.now();
    for (let i = 0; i <= 240; i++) frame(clock + i * (1000 / 60));
    expect(runnerShown()).toBe(0.78);
    runnerTo(1);
    runnerFinish(350);
    // No frame in the beat. The fade:
    runnerArrive(meter);
    expect(runnerShown()).toBe(1);
    // The frames after it leave it there.
    const now = clock + 5000;
    frame(now - 3);
    frame(now + 16);
    expect(runnerShown()).toBe(1);
  });

  // Only the fading curtain's own runner: a newer curtain's bar (a wait
  // that began in the beat) keeps its runner where it walks.
  it("leaves another curtain's runner where it is", () => {
    const old = element(426, 120);
    runnerBar(old, element(120, 120), 0.0851);
    runnerBar(element(426, 120), element(120, 120), 0.0851);
    runnerTo(0.04);
    runnerTo(0.5);
    runnerArrive(old);
    expect(runnerShown()).toBe(0.04);
  });

  // A curtain's bar starts at its first value (4%) at once, as it always
  // did. Walking in from 0, the runner stood past the bar's start for its
  // first moments, off the left of a painting's layout (CI, 17 Dec).
  it("puts a new bar's runner at the bar's first value", () => {
    runnerBar(element(426, 120), element(120, 120), 0.0851);
    runnerTo(0.04);
    expect(runnerShown()).toBe(0.04);
    expect(frames.length).toBe(0);
    // After that it walks.
    runnerTo(0.3);
    expect(runnerShown()).toBe(0.04);
    expect(frames.length).toBe(1);
  });
});
