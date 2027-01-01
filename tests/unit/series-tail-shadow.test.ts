import { describe, expect, it } from "vitest";
import { popsIn } from "../../scripts/series/continuity/shadow-pops";
import {
  reachFor,
  reachNext,
} from "../../scripts/series/episodes/ep2/cast/shadow-reach";

describe("the feet's shadow, toward a tail", () => {
  const HALF = 33,
    LIES = { out: 45, gap: 0 },
    /** The one shadow, as a picture has it. */
    told = (reaches: number) => [
      { whose: "its feet", dark: 0.62, wide: 2 * HALF + reaches, deep: 38 },
    ];
  /** From picture to picture, the tail's height and its champion's. */
  const film = (pictures: readonly { gap?: number; up?: number }[]) => {
    let reaches = reachFor(LIES, HALF);
    return pictures.map(({ gap = 0, up = 0 }) => {
      reaches = reachNext(
        reaches,
        reachFor({ ...LIES, gap }, HALF, up),
        1 / 30,
      );
      return reaches;
    });
  };
  it("reaches past the end of a tail at rest, on its side only", () => {
    expect(reachFor(LIES, HALF)).toBe(24);
    expect(reachFor({ ...LIES, out: -45 }, HALF)).toBe(-24);
  });
  // (Shot 44: it hangs 5 cm over the floor, and nothing went out to it.)
  it("does so under one just over the ground, not under one held up", () => {
    expect(reachFor({ ...LIES, gap: 5 }, HALF)).toBe(24);
    expect(reachFor({ ...LIES, gap: 18 }, HALF)).toBe(0);
  });
  it("is round where the tail's end is well within it", () => {
    expect(reachFor({ out: 20, gap: 0 }, HALF)).toBe(0);
  });
  it("goes out and back by small steps, however quick the tail", () => {
    const gaps = [0, 0, 30, 30, 30, 30, 30, 30, 30, 0, 0, 0, 0, 0, 0, 0],
      reaches = film(gaps.map((gap) => ({ gap })));
    expect(popsIn(reaches.map(told))).toEqual([]);
    expect(reaches[8]).toBe(0);
    expect(reaches.at(-1)).toBeCloseTo(24);
    for (const [i, it] of reaches.slice(1).entries())
      expect(Math.abs(it - reaches[i])).toBeLessThan(4.01);
  });
  // (Shots 45 and 47: an oval alone on the marble beside the feet's.)
  it("draws in as the feet leave the ground, and is out again after", () => {
    const ups = [0, 7, 15, 30, 45, 50, 45, 30, 15, 0, 0, 0, 0, 0, 0],
      hop = film(ups.map((up) => ({ up })));
    expect(popsIn(hop.map(told))).toEqual([]);
    expect(hop[7]).toBe(0);
    expect(hop.at(-1)).toBeCloseTo(24);
  });
});

describe("a shadow that pops", () => {
  const round = { whose: "a bag", dark: 0.62, wide: 30, deep: 20 },
    faint = { ...round, dark: 0.1 };
  it("is there or gone at once", () => {
    expect(popsIn([[], [round], [round], []]).map((it) => it.frame)).toEqual([
      1, 3,
    ]);
  });
  // (Shot 23: a held box's shadow lay on the floor for five pictures.)
  it("is on the floor in one picture and on the bench in the next", () => {
    const on = (up: number) => ({ ...round, at: { up } });
    expect(popsIn([[on(0)], [on(0.24)]])).toHaveLength(1);
    expect(popsIn([[on(0.24)], [on(0.24)]])).toEqual([]);
  });
  // (Shots 30 and 31: a heap of flour that begins to grow.)
  it("isn't one no wider than a hair", () => {
    expect(popsIn([[], [{ ...round, wide: 1, deep: 8 }]])).toEqual([]);
  });
  it("isn't one that comes by small steps, or goes from one surface to the next", () => {
    const steps = [0.1, 0.2, 0.35, 0.5, 0.62].map((dark) => [
      { ...round, dark },
    ]);
    expect(popsIn([[], ...steps])).toEqual([]);
    expect(popsIn([[round], [{ ...round, dark: 0.52 }, faint]])).toEqual([]);
  });
});
