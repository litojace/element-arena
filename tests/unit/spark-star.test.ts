import { describe, expect, it } from "vitest";
import { goldenTagMarkup } from "../../apps/client/src/lobby/golden-tag";
import { sparkStar, starPath } from "../../apps/client/src/ui/spark-star";

const points = (d: string) =>
  d
    .match(/-?[\d.]+ -?[\d.]+/g)!
    .map((p) => p.split(" ").map(Number) as [number, number]);

describe("the four-point star", () => {
  it("is the same star each quarter turn, one sharp point a side", () => {
    const all = points(starPath(12, 3.4));
    const set = new Set(all.map(([x, y]) => `${x + 0},${y + 0}`));
    for (const [x, y] of all) expect(set).toContain(`${-y + 0},${x + 0}`);
    // One point alone at each end, never two making a flat side.
    const ends = [...set].map((p) => p.split(",").map(Number));
    for (const axis of [0, 1])
      for (const end of [12, -12])
        expect(ends.filter((p) => p[axis] === end)).toHaveLength(1);
  });

  it("fits its viewBox, and is what Golden Hour's tag wears", () => {
    for (const [, d] of sparkStar("x").matchAll(/ d="([^"]+)"/g))
      for (const [x, y] of points(d)) {
        expect(Math.abs(x)).toBeLessThanOrEqual(12);
        expect(Math.abs(y)).toBeLessThanOrEqual(12);
      }
    expect(goldenTagMarkup()).toContain(sparkStar("lobby-golden-spark"));
  });
});
