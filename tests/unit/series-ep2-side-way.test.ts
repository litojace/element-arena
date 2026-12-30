import { describe, expect, it } from "vitest";
import { liesOn } from "../../scripts/series/episodes/ep2/cast/tail-lies";
import { sideWay } from "../../scripts/series/episodes/ep2/film/side-way";

const WAY = { from: 2.6, to: 2.1, start: 0.7, end: 1.1, steps: 2 };
const times = Array.from({ length: 61 }, (_, i) => 0.6 + i / 100);

describe("steps to the side", () => {
  it("begin and end with both feet under the body", () => {
    for (const [t, x] of [
      [0.6, WAY.from],
      [1.2, WAY.to],
    ]) {
      const { along, left, right } = sideWay(WAY, t);
      for (const at of [along, left.at, right.at]) expect(at).toBeCloseTo(x);
      expect(left.up + right.up).toBeCloseTo(0);
    }
  });
  it("move a foot only while it is off the ground, one at a time", () => {
    for (const [i, t] of times.slice(1).entries()) {
      const was = sideWay(WAY, times[i]),
        is = sideWay(WAY, t);
      expect(Math.min(is.left.up, is.right.up)).toBeLessThan(0.01);
      for (const foot of ["left", "right"] as const)
        if (was[foot].up < 0.01 && is[foot].up < 0.01)
          expect(is[foot].at).toBeCloseTo(was[foot].at);
    }
  });
});

describe("a tail's shadow", () => {
  const flat = (up: number) =>
    [0, 5, 10, 15].map((x) => ({ x, y: 10 - 3 - up, half: 3 }));
  it("is as long as what lies on the ground, in its middle", () => {
    expect(liesOn(flat(0), 10)).toEqual({ long: 15, middle: 10 });
  });
  it("shrinks as the tail goes up, and is gone before it is high", () => {
    expect(liesOn(flat(3), 10)!.long).toBeLessThan(10);
    expect(liesOn(flat(8), 10)).toBeUndefined();
  });
});
