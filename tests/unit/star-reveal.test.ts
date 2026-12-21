// A story stage's stars coming in on its results (story/star-reveal.ts):
// one beat per star won, far enough apart to count and under three a
// second; Reduce motion shows them at once with one ting; a loss shows
// none; every light ramps in and out (never a jump between frames); and
// each ting plays once per sheet, on its beat, only while the sheet is up.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  LIGHT_UP,
  playStarChimes,
  REVEAL_RUNS,
  STAR_CHIMES,
  STAR_POP,
  STAR_REVEAL,
  STAR_RING,
  starRevealPlan,
} from "../../apps/client/src/story/star-reveal";
import { CUES } from "../../apps/client/src/sfx-recipes";

describe("the plan", () => {
  it("gives each star won its beat, the goal it came from, and a ting a step up", () => {
    const plan = starRevealPlan(0b011, false);
    expect(plan.beats).toEqual([
      { star: 0, at: STAR_REVEAL.firstAt, chime: "star-1" },
      { star: 1, at: STAR_REVEAL.firstAt + STAR_REVEAL.every, chime: "star-2" },
    ]);
    expect(plan.allAt).toBeUndefined();
    expect(plan.sparkle).toBe(true);
    // The clear and the third goal: the second ting goes to the third star.
    expect(
      starRevealPlan(0b101, false).beats.map((b) => [b.star, b.chime]),
    ).toEqual([
      [0, "star-1"],
      [2, "star-2"],
    ]);
  });

  it("gives all three the row's glow after the last", () => {
    const plan = starRevealPlan(0b111, false);
    expect(plan.beats.map((b) => b.chime)).toEqual([...STAR_CHIMES]);
    expect(plan.allAt).toBe(plan.beats[2]!.at + STAR_REVEAL.allAfter);
  });

  it("shows nothing for a loss", () => {
    expect(starRevealPlan(0, false)).toEqual({
      beats: [],
      allAt: undefined,
      sparkle: true,
    });
  });

  it("shows the stars at once with Reduce motion: no ring, no glow", () => {
    const plan = starRevealPlan(0b111, true);
    expect(plan.beats.every((b) => b.at === 0)).toBe(true);
    expect(plan.sparkle).toBe(false);
    expect(plan.allAt).toBeUndefined();
  });

  it("keeps the beats countable and under three a second", () => {
    expect(STAR_REVEAL.every).toBeGreaterThanOrEqual(1000 / 3);
    expect(STAR_REVEAL.firstAt).toBeGreaterThan(0);
  });

  it("has a ting for each star", () => {
    for (const id of STAR_CHIMES) expect(CUES[id], id).toBeDefined();
  });
});

/** An easing curve as CSS names it: linear, or cubic-bezier(x1, y1, x2, y2). */
function easing(css: string) {
  if (css === "linear") return (x: number) => x;
  const [x1, y1, x2, y2] = css.match(/[\d.]+/g)!.map(Number);
  const bez = (t: number, a: number, b: number) =>
    3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
  return (x: number) => {
    let lo = 0,
      hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (bez(mid, x1!, x2!) < x) lo = mid;
      else hi = mid;
    }
    return bez((lo + hi) / 2, y1!, y2!);
  };
}
/** A keyframe list's opacity at progress p, the easing over the whole run. */
function opacityAt(frames: Keyframe[], ease: (x: number) => number, p: number) {
  const n = frames.length;
  const offsets = frames.map((f, i) => (f.offset as number) ?? i / (n - 1));
  const e = ease(p);
  for (let i = 1; i < n; i++)
    if (e <= offsets[i]! || i === n - 1) {
      const a = Number(frames[i - 1]!.opacity),
        b = Number(frames[i]!.opacity);
      const span = offsets[i]! - offsets[i - 1]!;
      return a + ((b - a) * (e - offsets[i - 1]!)) / span;
    }
  return Number(frames[n - 1]!.opacity);
}

describe("every light fades in and out", () => {
  it.each(Object.entries(REVEAL_RUNS))(
    "%s never jumps between frames at 60 fps",
    (part, run) => {
      const ease = easing(run.easing);
      const steps = Math.ceil(run.duration / (1000 / 60));
      let last = opacityAt(run.keyframes, ease, 0);
      expect(last).toBeCloseTo(Number(run.keyframes[0]!.opacity), 6);
      for (let s = 1; s <= steps; s++) {
        const now = opacityAt(run.keyframes, ease, Math.min(1, s / steps));
        expect(
          Math.abs(now - last),
          `${part} at frame ${s}`,
        ).toBeLessThanOrEqual(0.3);
        last = now;
      }
    },
  );
  it("brings the star, its ring and the lights in from clear", () => {
    for (const part of ["star", "ring", "goal", "all"] as const)
      expect(Number(REVEAL_RUNS[part].keyframes[0]!.opacity), part).toBe(0);
    // A goal's words start in the quieter cream, never hidden.
    expect(Number(REVEAL_RUNS.words.keyframes[0]!.opacity)).toBeGreaterThan(
      0.5,
    );
  });
  it("leaves the ring and the lights clear, the star shown", () => {
    expect(Number(STAR_RING.at(-1)!.opacity)).toBe(0);
    expect(Number(LIGHT_UP.at(-1)!.opacity)).toBe(0);
    expect(Number(STAR_POP.at(-1)!.opacity)).toBe(1);
  });
});

describe("the tings", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("plays each star's ting on its beat, once per sheet however often it is drawn", () => {
    const chime = vi.fn();
    const plan = starRevealPlan(0b011, false);
    playStarChimes("sheet-1", plan, chime, () => true);
    playStarChimes("sheet-1", plan, chime, () => true);
    vi.advanceTimersByTime(STAR_REVEAL.firstAt);
    expect(chime.mock.calls).toEqual([["star-1"]]);
    vi.advanceTimersByTime(STAR_REVEAL.every);
    expect(chime.mock.calls).toEqual([["star-1"], ["star-2"]]);
    // Saved with a third star: only the new one rings.
    playStarChimes("sheet-1", starRevealPlan(0b111, false), chime, () => true);
    vi.advanceTimersByTime(5000);
    expect(chime.mock.calls.map((c) => c[0])).toEqual([
      "star-1",
      "star-2",
      "star-3",
    ]);
  });

  it("plays one ting, the highest, with Reduce motion", () => {
    const chime = vi.fn();
    playStarChimes("sheet-2", starRevealPlan(0b011, true), chime, () => true);
    vi.advanceTimersByTime(1);
    expect(chime.mock.calls).toEqual([["star-2"]]);
  });

  it("plays none for a loss, or once the sheet is gone", () => {
    const chime = vi.fn();
    playStarChimes("sheet-3", starRevealPlan(0, false), chime, () => true);
    playStarChimes("sheet-4", starRevealPlan(0b001, false), chime, () => false);
    vi.advanceTimersByTime(5000);
    expect(chime).not.toHaveBeenCalled();
  });

  it("drops a sheet's tings still to come when the next sheet shows", () => {
    const chime = vi.fn();
    playStarChimes("sheet-5", starRevealPlan(0b111, false), chime, () => true);
    vi.advanceTimersByTime(STAR_REVEAL.firstAt);
    playStarChimes("sheet-6", starRevealPlan(0, false), chime, () => true);
    vi.advanceTimersByTime(5000);
    expect(chime.mock.calls).toEqual([["star-1"]]);
  });
});
