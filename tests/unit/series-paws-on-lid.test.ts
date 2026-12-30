/** Paws on a lid stay on one spot of it, clear of the ropes (scripts/series). */
import { expect, test } from "vitest";
import { boneEnd, bonesTo } from "../../scripts/series/engine/reach";
import {
  LIFTS_BY,
  PAWS_ON_LID,
} from "../../scripts/series/episodes/ep1/paws-on-lid";
import { BOX, ROPE } from "../../scripts/series/props/box-size";

test("a paw gets to its spot from wherever its shoulder is", () => {
  const long = { upper: 18, fore: 18 },
    spot = { x: 12, y: 30 };
  for (const lean of [-0.2, 0, 0.15])
    for (const out of [1, -1] as const)
      for (const from of [
        { x: 0, y: 0 },
        { x: 9, y: 4 },
      ]) {
        const on = { lean, out },
          { bones, short } = bonesTo(from, spot, long, on),
          elbow = boneEnd(from, bones.upper, long.upper, on),
          paw = boneEnd(elbow, bones.fore, long.fore, on);
        expect(short).toBe(0);
        expect(paw.x).toBeCloseTo(spot.x);
        expect(paw.y).toBeCloseTo(spot.y);
      }
});
test("one too far away is reached for with the arm straight", () => {
  const { bones, short } = bonesTo(
    { x: 0, y: 0 },
    { x: 0, y: 50 },
    { upper: 18, fore: 18 },
    { lean: 0, out: 1 },
  );
  expect(short).toBeCloseTo(14);
  expect(bones.upper).toBeCloseTo(bones.fore);
});
test("every paw lies between the two ropes and touches neither", () => {
  /** Half a paw and half a rope, in the box's units. */
  const CLEAR = 9;
  const [left, right] = ROPE.at;
  for (const [where, paws] of Object.entries(PAWS_ON_LID))
    for (const [across] of Object.values(paws)) {
      expect(across - left, where).toBeGreaterThan(CLEAR);
      expect(right - across, where).toBeGreaterThan(CLEAR);
    }
});
test("a box is lifted by its sides: at a rope or past it, still on the lid", () => {
  const NEAR = 8;
  for (const [i, [across]] of Object.values(LIFTS_BY).entries()) {
    expect(Math.abs(across)).toBeLessThan(BOX.half);
    expect(Math.abs(across)).toBeGreaterThan(Math.abs(ROPE.at[i]) - NEAR);
  }
});
