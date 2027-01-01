import { describe, expect, it } from "vitest";
import { popsIn } from "../../scripts/series/continuity/shadow-pops";
import {
  liesNext,
  liesOn,
  lyingNow,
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
    return told(shadowOfLying(lyingNow(long, 0), up));
  };
  const told = ({ dark, size }: ReturnType<typeof shadowOfLying>) => [
    { whose: "a tail", dark, wide: size[0], deep: size[1] },
  ];
  it("is whole under a tail at rest", () => {
    expect(shadowOfLying(lyingNow(8, 0))).toEqual({ dark: 1, size: [15, 15] });
  });
  // (Shot 9: three pictures long 0.3 cm of it touched, and a dot blinked.)
  it("doesn't blink under one that only brushes the ground", () => {
    const brushes = [0, 0, 0.2, 0.3, 0.2, 0, 0].map((it) => seen(it));
    expect(popsIn(brushes)).toEqual([]);
    expect(seen(0.3)[0].dark).toBeLessThan(0.02);
  });
  // (Shots 14 to 45: a tail that wags is off the ground in one picture.)
  it("comes and goes over some pictures, however quick the tail", () => {
    const flicks = [12, 12, 0, 0, 0, 0, 0, 0, 0, 30, 30, 30, 30, 30, 30, 30];
    let lying = lyingNow(12, 20);
    const pictures = flicks.map((long) => {
      lying = liesNext(lying, lyingNow(long, long ? 20 : 0), 1 / 30);
      return lying;
    });
    expect(popsIn(pictures.map((it) => told(shadowOfLying(it))))).toEqual([]);
    expect(pictures[8].lies).toBe(0);
    expect(pictures.at(-1)!.lies).toBe(1);
    // It pales where it lay.
    expect(pictures[4].along).toBe(20);
  });
  // (Shot 23: it shrank as fast as it paled, to a dark dot under the tail.)
  it("pales, and never shrinks, as the tail lifts bit by bit", () => {
    let lying = lyingNow(12, 20);
    const whole = shadowOfLying(lying).size;
    for (const long of [4, 2, 1, 0.5, 0]) {
      lying = liesNext(lying, lyingNow(long, 25), 1 / 30);
      const { size } = shadowOfLying(lying);
      expect(size[0]).toBeGreaterThanOrEqual(whole[0]);
      expect(size[1]).toBeGreaterThanOrEqual(whole[1]);
    }
    expect(lying.lies).toBeLessThan(0.3);
  });
  it("is about as wide as deep at the least, never a thin upright blot", () => {
    for (let long = 0; long <= 20; long += 0.25) {
      const { size } = shadowOfLying(lyingNow(long, 0));
      expect(size[1]).toBeLessThan(size[0] * 1.35 + 0.01);
    }
  });
  // (Shot 47: a dark streak by the feet, three pictures before they were down.)
  it("doesn't come before the feet are down, then comes bit by bit", () => {
    let lying = lyingNow(0, 0, 90);
    const pictures = [70, 45, 28, 15, 0, 0, 0, 0, 0, 0].map((up) => {
      lying = liesNext(lying, lyingNow(14, 20, up), 1 / 30);
      return { up, dark: shadowOfLying(lying, up).dark, lying };
    });
    for (const { up, dark } of pictures) if (up) expect(dark).toBe(0);
    expect(
      popsIn(pictures.map(({ up, lying }) => told(shadowOfLying(lying, up)))),
    ).toEqual([]);
    expect(pictures.at(-1)!.dark).toBeCloseTo(1);
  });
  // (Shots 45 and 47: an oval alone on the marble beside the feet's.)
  it("is gone at the top of a hop, and whole again soon after", () => {
    let lying = lyingNow(14, 20);
    const hop = [0, 7, 13, 17, 15, 9, 0, 0, 0, 0, 0, 0, 0].map((up) => {
      lying = liesNext(lying, lyingNow(14, 20, up), 1 / 30);
      return shadowOfLying(lying, up).dark;
    });
    expect(hop.slice(2, 5)).toEqual([0, 0, 0]);
    expect(hop[5]).toBeLessThan(0.1);
    expect(hop.at(-1)).toBeCloseTo(1);
  });
  it("pales by small steps as its champion leaves the ground", () => {
    const rises = [0, 2, 4, 6, 8, 10, 12, 14].map((up) => seen(8, up));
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
