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
  STAR_LAND,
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

  it("shows nothing for a loss, and sounds nothing", () => {
    expect(starRevealPlan(0, false)).toEqual({
      beats: [],
      allAt: undefined,
      sparkle: true,
      sounds: [],
    });
  });

  it("sounds each star: a whoosh as it flies in, its ting as it lands; all three a fanfare", () => {
    const land = STAR_LAND;
    const two = starRevealPlan(0b011, false);
    expect(two.sounds).toEqual([
      { part: 0, at: 500, cue: "star-fly" },
      { part: 0, at: 500 + land, cue: "star-1" },
      { part: 1, at: 900, cue: "star-fly" },
      { part: 1, at: 900 + land, cue: "star-2" },
    ]);
    // A slot left empty stays silent: two stars, two tings, no third sound.
    const three = starRevealPlan(0b111, false);
    expect(three.sounds.map((s) => s.cue)).toEqual([
      "star-fly",
      "star-1",
      "star-fly",
      "star-2",
      "star-fly",
      "star-3",
      "stars-all",
    ]);
    expect(three.sounds.at(-1)!.at).toBe(three.allAt);
    // In time order, and the fanfare after the last ting.
    const times = three.sounds.map((s) => s.at);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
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

  it("has every sound it plays", () => {
    for (const id of [...STAR_CHIMES, "star-fly", "stars-all"] as const)
      expect(CUES[id], id).toBeDefined();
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

describe("the ting on the landing", () => {
  it("plays as the eased pop reaches its peak, not at its peak's share of the time", () => {
    // The spring eases the whole pop: its peak (offset 0.6) comes at about
    // 71 ms of 380. Timed at 60% of the time (228 ms), the ting rang about
    // 140 ms after the star had landed, in the clip's frames (#1505).
    const peak = STAR_POP.findIndex((k) => k.offset !== undefined);
    expect(STAR_POP[peak]!.offset).toBe(0.6);
    expect(REVEAL_RUNS.star.easing).toBe("cubic-bezier(0.2, 0.8, 0.3, 1)");
    expect(STAR_LAND).toBeGreaterThanOrEqual(68);
    expect(STAR_LAND).toBeLessThanOrEqual(74);
  });
});

describe("the sounds", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const land = STAR_LAND;

  it("plays each star's sounds on its beat, once per sheet however often it is drawn", () => {
    const play = vi.fn();
    const plan = starRevealPlan(0b011, false);
    playStarChimes("sheet-1", plan, play, () => true);
    playStarChimes("sheet-1", plan, play, () => true);
    vi.advanceTimersByTime(STAR_REVEAL.firstAt);
    expect(play.mock.calls).toEqual([["star-fly"]]);
    vi.advanceTimersByTime(land);
    expect(play.mock.calls).toEqual([["star-fly"], ["star-1"]]);
    vi.advanceTimersByTime(2000);
    expect(play.mock.calls.map((c) => c[0])).toEqual([
      "star-fly",
      "star-1",
      "star-fly",
      "star-2",
    ]);
    // Saved with a third star: only the new one sounds, and the fanfare.
    playStarChimes("sheet-1", starRevealPlan(0b111, false), play, () => true);
    vi.advanceTimersByTime(5000);
    expect(play.mock.calls.map((c) => c[0]).slice(4)).toEqual([
      "star-fly",
      "star-3",
      "stars-all",
    ]);
  });

  it("plays one ting, the highest, with Reduce motion", () => {
    const play = vi.fn();
    playStarChimes("sheet-2", starRevealPlan(0b011, true), play, () => true);
    vi.advanceTimersByTime(5000);
    expect(play.mock.calls).toEqual([["star-2"]]);
  });

  it("plays none for a loss, or once the sheet is gone", () => {
    const play = vi.fn();
    playStarChimes("sheet-3", starRevealPlan(0, false), play, () => true);
    playStarChimes("sheet-4", starRevealPlan(0b001, false), play, () => false);
    vi.advanceTimersByTime(5000);
    expect(play).not.toHaveBeenCalled();
  });

  it("drops a sheet's sounds still to come when the next sheet shows", () => {
    const play = vi.fn();
    playStarChimes("sheet-5", starRevealPlan(0b111, false), play, () => true);
    vi.advanceTimersByTime(STAR_REVEAL.firstAt + land);
    playStarChimes("sheet-6", starRevealPlan(0, false), play, () => true);
    vi.advanceTimersByTime(5000);
    expect(play.mock.calls).toEqual([["star-fly"], ["star-1"]]);
  });
});
