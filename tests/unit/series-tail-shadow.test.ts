import { describe, expect, it } from "vitest";
import { popsIn } from "../../scripts/series/continuity/shadow-pops";
import {
  liesNext,
  liesOn,
  lyingNow,
  reachesTo,
} from "../../scripts/series/episodes/ep2/cast/tail-lies";

const flat = (up: number) =>
  [0, 5, 10, 15].map((x) => ({ x, y: 10 - 3 - up, half: 3 }));

describe("what of a tail lies on the ground", () => {
  it("is as long as what touches, in its middle", () => {
    expect(liesOn(flat(0), 10)).toEqual({ long: 15, middle: 10 });
  });
  it("shrinks as the tail goes up, and is gone before it is high", () => {
    expect(liesOn(flat(3), 10)!.long).toBeLessThan(10);
    expect(liesOn(flat(8), 10)).toBeUndefined();
  });
});

describe("the feet's shadow, toward a tail", () => {
  const HALF = 33,
    /** The one shadow, as a picture has it. */
    told = (reaches: number) => [
      { whose: "its feet", dark: 0.62, wide: 2 * HALF + reaches, deep: 38 },
    ];
  it("reaches past a tail at rest, on its side only", () => {
    expect(reachesTo(lyingNow(20, 40), HALF)).toBe(24);
    expect(reachesTo(lyingNow(20, -40), HALF)).toBe(-24);
  });
  it("is round under one whose tail lies within it, or not at all", () => {
    expect(reachesTo(lyingNow(8, 10), HALF)).toBe(0);
    expect(reachesTo(lyingNow(0, 40), HALF)).toBe(0);
  });
  it("hardly moves for a tail that only brushes the ground", () => {
    expect(reachesTo(lyingNow(0.3, 40), HALF)).toBeLessThan(0.5);
  });
  // (Shots 14 to 45: a tail that wags is off the ground in one picture.)
  it("goes out and back over some pictures, however quick the tail", () => {
    const flicks = [20, 20, 0, 0, 0, 0, 0, 0, 0, 20, 20, 20, 20, 20, 20, 20];
    let lying = lyingNow(20, 40);
    const reaches = flicks.map((long) => {
      lying = liesNext(lying, lyingNow(long, long ? 40 : 0), 1 / 30);
      return reachesTo(lying, HALF);
    });
    expect(popsIn(reaches.map(told))).toEqual([]);
    expect(reaches[8]).toBe(0);
    expect(reaches.at(-1)).toBeCloseTo(24);
    reaches
      .slice(1)
      .forEach((it, i) => expect(Math.abs(it - reaches[i])).toBeLessThan(6));
  });
  // (Shots 45 and 47: an oval alone on the marble beside the feet's.)
  it("is round at the top of a hop, and out again once the feet are down", () => {
    let lying = lyingNow(20, 40);
    const hop = [0, 7, 13, 17, 15, 9, 0, 0, 0, 0, 0, 0, 0].map((up) => {
      lying = liesNext(lying, lyingNow(20, 40, up), 1 / 30);
      return reachesTo(lying, HALF, up);
    });
    expect(hop.slice(2, 5)).toEqual([0, 0, 0]);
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
