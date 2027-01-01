import { describe, expect, it } from "vitest";
import type { Point } from "../../scripts/series/engine/arms";
import {
  STEP,
  thicknessOf,
  type ArmOver,
} from "../../scripts/series/props/leg-line";
import {
  aroundAll,
  arcPoints,
  evenly,
  filled,
  hullOf,
} from "../../scripts/series/props/outline";

const HIP: Point = { x: 0, y: 0 },
  DEEP = 11;
/** A leg of two stretches and a round-ended foot, its toes to the right. */
function edgeWith(ankle: Point) {
  const knee = { x: ankle.x / 2 + 3, y: ankle.y / 2 },
    heel = { x: ankle.x - 6, y: ankle.y + DEEP - 6 },
    toes = { x: ankle.x + 12, y: ankle.y + DEEP - 6 };
  const round = aroundAll([
    arcPoints(hullOf(HIP, 9, knee, 10)),
    arcPoints(hullOf(knee, 9.98, ankle, 10.9)),
    arcPoints(hullOf(heel, 6, toes, 6)),
  ]);
  return filled(
    evenly(round, STEP, { x: ankle.x + 3, y: ankle.y + DEEP }),
    2.6 / STEP,
  );
}
const WAY = { x: 0.8, y: 0.6 };
const lineOf = (ankle: Point, arms: readonly ArmOver[] = []) => {
  const edge = edgeWith(ankle);
  return {
    edge,
    ...thicknessOf({
      ...{ edge, ahead: 1 as const, melts: 1, arms },
      swells: { way: WAY, from: -6.6, to: 2.4 },
    }),
  };
};
/** An ankle on its way from behind its hip to before it, close under it. */
const SWING = Array.from({ length: 61 }, (_, i) => ({
  x: -14 + (28 * i) / 60,
  y: 6 + 5 * Math.abs(i / 30 - 1),
}));
const round = <T>(list: readonly T[], i: number) =>
  list[(i + list.length) % list.length];

describe("the line round a leg that swings under its body", () => {
  it.each(SWING)("ends thin at both its ends, its ankle at $x, $y", (ankle) => {
    const { over } = lineOf(ankle);
    expect(Math.max(...over)).toBeGreaterThan(0.99);
    expect(Math.min(...over)).toBe(0);
    for (const [i, it] of over.entries())
      expect(Math.abs(it - round(over, i + 1))).toBeLessThan(0.2);
  });
  it.each(SWING)("has no corner, its ankle at $x, $y", (ankle) => {
    const { edge } = lineOf(ankle),
      turnAt = (i: number) => {
        const [a, b, c] = [i - 1, i, i + 1].map((at) => round(edge, at)),
          [into, out] = [
            { x: b.x - a.x, y: b.y - a.y },
            { x: c.x - b.x, y: c.y - b.y },
          ];
        return Math.atan2(
          into.x * out.y - into.y * out.x,
          into.x * out.x + into.y * out.y,
        );
      };
    for (const i of edge.keys()) expect(Math.abs(turnAt(i))).toBeLessThan(0.35);
  });
  it("changes little from one picture to the next", () => {
    const lengths = SWING.map(
      (ankle) => lineOf(ankle).over.reduce((a, b) => a + b) * STEP,
    );
    for (let i = 1; i < lengths.length; i++)
      expect(Math.abs(lengths[i] - lengths[i - 1])).toBeLessThan(3);
  });
});

describe("the line of a leg that looks out from under an arm", () => {
  const ankle = { x: 2, y: 8 },
    /** One that hangs over the front of that thigh, so far to the right. */
    armAt = (x: number): ArmOver => ({
      from: { x, y: -40 },
      to: { x, y: 40 },
      half: 8,
    }),
    front = (arm: ArmOver) => {
      const { edge, over } = lineOf(ankle, [arm]);
      return Math.max(
        ...over.filter((_, i) => edge[i].x > arm.from.x + arm.half),
      );
    },
    most = Math.max(...edgeWith(ankle).map(({ x }) => x));
  it("isn't there while it only lines that arm's edge", () => {
    expect(front(armAt(most - 8 - 2))).toBe(0);
  });
  it("is whole once it is clear of it", () => {
    expect(front(armAt(most - 8 - 9))).toBeGreaterThan(0.95);
  });
  it("comes little by little in between", () => {
    const seen = Array.from({ length: 41 }, (_, i) =>
      front(armAt(most - 8 - 2 - (7 * i) / 40)),
    );
    for (let i = 1; i < seen.length; i++) {
      expect(seen[i]).toBeGreaterThanOrEqual(seen[i - 1] - 1e-9);
      expect(seen[i] - seen[i - 1]).toBeLessThan(0.15);
    }
  });
  it("has no cut end where it is seen, whatever that arm lies over", () => {
    for (const x of Array.from({ length: 50 }, (_, i) => i - 25))
      for (const y of [0, 6, 12, 18]) {
        // One lying across: its sole looks out under it, its thigh over it.
        const arm = { from: { x, y }, to: { x: x + 20, y: y + 4 }, half: 4 },
          { over, covered } = lineOf(ankle, [arm]);
        for (const [i, it] of over.entries())
          if (!covered[i] && !round(covered, i + 1))
            expect(Math.abs(it - round(over, i + 1))).toBeLessThan(0.2);
      }
  });
  it("stays whole out past its body, where it is the edge of them both", () => {
    const { past } = lineOf(ankle, [armAt(most - 10)]);
    expect(past).toEqual(lineOf(ankle).past);
  });
});
