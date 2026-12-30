import { describe, expect, it } from "vitest";
import { boneEnd, bonesOnto, bonesTo } from "../../scripts/series/engine/reach";
import type { Point } from "../../scripts/series/engine/arms";

const SHOULDER = { x: 0, y: 0 },
  LONG = { upper: 15.7, fore: 15.7 },
  ON = { lean: 0, out: 1 } as const;
/** Spots ever farther from the shoulder, on a slant, in even steps. */
const SPOTS: Point[] = Array.from({ length: 61 }, (_, i) => {
  const far = 20 + i * 0.25;
  return { x: far * 0.45, y: far * Math.sqrt(1 - 0.45 ** 2) };
});
function elbows(reach: typeof bonesOnto) {
  return SPOTS.map((spot) => {
    const { bones, looks } = reach(SHOULDER, spot, LONG, ON);
    return boneEnd(SHOULDER, bones.upper, LONG.upper * looks, ON);
  });
}
const mostInAStep = (line: readonly Point[]) =>
  Math.max(
    ...line
      .slice(1)
      .map((b, i) => Math.hypot(b.x - line[i].x, b.y - line[i].y)),
  );

describe("an arm that reaches toward us onto a spot", () => {
  it("puts its paw there", () => {
    const spot = { x: 5, y: 24 },
      { bones, looks, short } = bonesOnto(SHOULDER, spot, LONG, ON),
      elbow = boneEnd(SHOULDER, bones.upper, LONG.upper * looks, ON),
      paw = boneEnd(elbow, bones.fore, LONG.fore * looks, ON);
    expect(short).toBe(0);
    expect(paw.x).toBeCloseTo(spot.x, 6);
    expect(paw.y).toBeCloseTo(spot.y, 6);
  });
  it("never looks longer than it is, and stays short of what is too far", () => {
    for (const spot of SPOTS)
      expect(bonesOnto(SHOULDER, spot, LONG, ON).looks).toBeLessThanOrEqual(1);
    expect(bonesOnto(SHOULDER, SPOTS.at(-1)!, LONG, ON).short).toBeGreaterThan(
      3,
    );
  });
  it("its elbow never springs as the spot moves away", () => {
    // (One that may go quite straight does: over 1.4 in one step of 0.25.)
    expect(mostInAStep(elbows(bonesTo))).toBeGreaterThan(1);
    expect(mostInAStep(elbows(bonesOnto))).toBeLessThan(0.5);
  });
});
