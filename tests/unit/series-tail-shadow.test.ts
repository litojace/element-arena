import { describe, expect, it } from "vitest";
import { popsIn } from "../../scripts/series/continuity/shadow-pops";
import {
  liesOn,
  shadowOfLying,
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

describe("a tail's shadow", () => {
  /** With so many cm on the ground, as a picture has it. */
  const seen = (long: number, up = 0) => {
    const { dark, size } = shadowOfLying(long, up);
    return [{ whose: "a tail", dark, wide: size[0], deep: size[1] }];
  };
  it("is whole under a tail at rest", () => {
    expect(shadowOfLying(8)).toEqual({ dark: 1, size: [15, 15] });
  });
  // (Shot 9: three pictures long 0.3 cm of it touched, and a dot blinked.)
  it("doesn't blink under one that only brushes the ground", () => {
    const brushes = [0, 0, 0.2, 0.3, 0.2, 0, 0].map((it) => seen(it));
    expect(popsIn(brushes)).toEqual([]);
    expect(seen(0.3)[0].dark).toBeLessThan(0.02);
  });
  it("is about as wide as deep at the least, never a thin upright blot", () => {
    for (let long = 0; long <= 20; long += 0.25) {
      const { size } = shadowOfLying(long);
      expect(size[1]).toBeLessThan(size[0] * 1.25 + 0.01);
    }
  });
  it("pales by small steps as its champion leaves the ground", () => {
    const rises = [0, 5, 10, 15, 20, 25, 30, 35].map((up) => seen(8, up));
    expect(popsIn(rises.slice(-2))).toEqual([]);
    expect(rises.at(-1)![0].dark).toBe(0);
    rises.slice(1).forEach(([it], i) => {
      expect(it.dark).toBeLessThanOrEqual(rises[i][0].dark);
      expect(rises[i][0].dark - it.dark).toBeLessThan(0.3);
    });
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
  it("isn't one that comes by small steps, or goes from one surface to the next", () => {
    const steps = [0.1, 0.2, 0.35, 0.5, 0.62].map((dark) => [
      { ...round, dark },
    ]);
    expect(popsIn([[], ...steps])).toEqual([]);
    expect(popsIn([[round], [{ ...round, dark: 0.52 }, faint]])).toEqual([]);
  });
});
