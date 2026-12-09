import { describe, expect, it } from "vitest";
import { FRAME_MS_MAX, frameTime } from "../../apps/client/src/frame-time";

describe("the time a battle frame covers", () => {
  it("is the time that really passed, whatever Phaser's smoothed delta says", () => {
    // A 30 fps phone in Phaser's cool down: it says 16.7, 33.3 passed.
    expect(frameTime(1033.3, 1000, 16.7)).toBeCloseTo(33.3, 6);
    // A 15 fps frame.
    expect(frameTime(2066.7, 2000, 16.7)).toBeCloseTo(66.7, 6);
    // And at 60 fps the two agree.
    expect(frameTime(3016.7, 3000, 16.7)).toBeCloseTo(16.7, 6);
  });

  it("adds up to real time over a run of uneven frames", () => {
    let last = 5000,
      total = 0;
    const at = [5020, 5075, 5090, 5190, 5210, 5400];
    for (const now of at) {
      total += frameTime(now, last, 16.7);
      last = now;
    }
    expect(total).toBeCloseTo(400, 6);
  });

  it("counts a long gap (the loop slept, a frame hung) as its cap", () => {
    expect(frameTime(60_000, 1000, 16.7)).toBe(FRAME_MS_MAX);
    // Enough for anything eased with a 30 ms time constant to arrive.
    expect(1 - Math.exp(-FRAME_MS_MAX / 30)).toBeGreaterThan(0.999);
  });

  it("takes Phaser's delta for the first frame, and is never negative", () => {
    expect(frameTime(1234, 0, 16.7)).toBeCloseTo(16.7, 6);
    expect(frameTime(1234, 0, 9999)).toBe(FRAME_MS_MAX);
    // (Two clocks a fraction of a ms apart.)
    expect(frameTime(999.8, 1000, 16.7)).toBe(0);
  });
});
