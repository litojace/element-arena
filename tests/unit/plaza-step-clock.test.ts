import { describe, expect, it } from "vitest";
import { PlazaStepClock } from "../../apps/client/src/plaza/plaza-step-clock";

/** A frame at `at` that steps the time since the last one, at most `cap` s. */
function frame(c: PlazaStepClock, at: number, last: number, cap = 1) {
  const moveDt = Math.max(0, Math.min(cap, (at - last) / 1000));
  const skipped = c.frame(at, moveDt);
  c.ran(moveDt);
  return skipped;
}

describe("the clock Plaza inputs are stamped on", () => {
  it("runs with the steps while frames come", () => {
    const c = new PlazaStepClock();
    let last = 5000;
    for (let at = 5016; at <= 8000; at += 16) {
      expect(frame(c, at, last)).toBe(0);
      last = at;
    }
    // From the first frame's start: real time, to the ms.
    expect(c.now).toBeCloseTo(last - 5000, 6);
  });

  it("keeps real time through a scene asleep behind the Shop", () => {
    const c = new PlazaStepClock();
    let last = 1000;
    for (let at = 1016; at <= 2000; at += 16) {
      frame(c, at, last);
      last = at;
    }
    const before = c.now;
    // Asleep for 20 s: no frames, and wake() starts `last` afresh.
    const woke = last + 20_000;
    last = woke;
    const skipped = frame(c, woke + 16, last);
    expect(skipped).toBeCloseTo(20_000, 6);
    // The clock stood 20 s behind the server's before; now it has them.
    expect(c.now - before).toBeCloseTo(20_016, 6);
  });

  it("keeps real time past a frame longer than the step's limit", () => {
    const c = new PlazaStepClock();
    frame(c, 116, 100);
    const before = c.now;
    // A 2.5 s frame steps you one second; the rest still passed.
    const skipped = frame(c, 2616, 116);
    expect(skipped).toBeCloseTo(1500, 6);
    expect(c.now - before).toBeCloseTo(2500, 6);
  });

  it("puts the time with no step before the frame's own steps", () => {
    const c = new PlazaStepClock();
    frame(c, 16, 0);
    const moveDt = 0.016;
    c.frame(10_032, moveDt);
    // An input stamped now is stamped at the frame's start, not 10 s ago.
    expect(c.now).toBeCloseTo(10_032 - 16, 6);
    c.ran(moveDt);
    expect(c.now).toBeCloseTo(10_032, 6);
  });

  it("never runs back, and leaves a frame clock's fraction of a ms alone", () => {
    const c = new PlazaStepClock();
    frame(c, 16, 0);
    const before = c.now;
    // The frame's stamp a little before the last one (two clocks).
    expect(c.frame(15.6, 0)).toBe(0);
    expect(c.now).toBe(before);
    expect(c.frame(16.4, 0)).toBe(0);
    expect(c.now).toBe(before);
  });
});
