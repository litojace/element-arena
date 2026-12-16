import { describe, expect, it } from "vitest";
import {
  fadeInOut,
  passingLight,
  riseThenThin,
  smoothstep,
} from "../../apps/client/src/animation/fade-curves";

// Blinks fade (owner, 16 Dec): nothing goes from nothing to full in a frame.

/** The largest change between two neighbouring samples of `f` over 0..1. */
function largestStep(f: (k: number) => number, samples: number) {
  let most = 0;
  for (let i = 1; i <= samples; i++)
    most = Math.max(most, Math.abs(f(i / samples) - f((i - 1) / samples)));
  return most;
}

describe("fade curves", () => {
  it("smoothstep holds its ends and eases between", () => {
    expect(smoothstep(0, 1, -1)).toBe(0);
    expect(smoothstep(0, 1, 2)).toBe(1);
    expect(smoothstep(0, 1, 0.5)).toBeCloseTo(0.5);
    expect(smoothstep(2, 2, 1)).toBe(0);
    expect(smoothstep(2, 2, 3)).toBe(1);
  });

  it("a ring is born from nothing and thins to nothing, so its loop never pops", () => {
    expect(riseThenThin(0)).toBe(0);
    expect(riseThenThin(1)).toBe(0);
    expect(riseThenThin(0.15)).toBeCloseTo(0.85);
    // A one-second ring drawn at 60 fps rises over nine frames: its
    // steepest frame changes it by under a fifth (a pop is the whole step,
    // 0 to 1, in one frame), across the loop's seam too (1 → 0 is 0 → 0).
    expect(largestStep((k) => riseThenThin(k), 60)).toBeLessThan(0.2);
    expect(Math.abs(riseThenThin(0) - riseThenThin(1))).toBe(0);
  });

  it("a mark shown for a while fades in and out at its edges", () => {
    expect(fadeInOut(0, 0.1, 0.2)).toBe(0);
    expect(fadeInOut(1, 0.1, 0.2)).toBe(0);
    expect(fadeInOut(0.5, 0.1, 0.2)).toBe(1);
    expect(largestStep((k) => fadeInOut(k, 0.1, 0.2), 120)).toBeLessThan(0.15);
  });

  it("a light passed round lamps crossfades, never jumps or leaves a gap", () => {
    const n = 6;
    // In the middle of its turn, one lamp is full and the rest dark.
    expect(passingLight(2.5, 2, n)).toBe(1);
    expect(passingLight(2.5, 3, n)).toBe(0);
    // At a hand-over both are at half.
    expect(passingLight(3, 2, n)).toBeCloseTo(0.5);
    expect(passingLight(3, 3, n)).toBeCloseTo(0.5);
    // Round the loop at 60 fps over 450 ms a lamp: small steps, and the
    // lamps together never drop below about full.
    for (let i = 0; i < n; i++)
      expect(
        largestStep((k) => passingLight(k * n, i, n), n * 27),
      ).toBeLessThan(0.2);
    for (let r = 0; r < n; r += 0.01) {
      let sum = 0;
      for (let i = 0; i < n; i++) sum += passingLight(r, i, n);
      expect(sum).toBeGreaterThan(0.99);
    }
  });
});
