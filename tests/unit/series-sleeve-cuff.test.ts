import { describe, expect, it } from "vitest";
import { FRONT } from "../../scripts/series/engine/arm-poses";
import type { Point } from "../../scripts/series/engine/arms";
import { BONES } from "../../scripts/series/engine/skeleton";
import { cutFor, pastElbow } from "../../scripts/series/props/sleeve";

/** Seen from the front: degrees out from straight down, as arm-poses.ts. */
const along = (from: Point, degrees: number, long: number): Point => ({
  x: from.x + Math.sin((degrees * Math.PI) / 180) * long,
  y: from.y + Math.cos((degrees * Math.PI) / 180) * long,
});
const SHOULDER = { x: 0, y: 0 };
const armIn = (pose: { upper: number; fore: number }) => {
  const { half, upper, fore } = BONES.voltkit,
    elbow = along(SHOULDER, pose.upper, upper);
  return {
    ...{ shoulder: SHOULDER, elbow, half },
    paw: along(elbow, pose.fore, fore),
  };
};
const inside = (at: Point, corners: readonly Point[]) => {
  const sides = corners.map((a, i) => {
    const b = corners[(i + 1) % corners.length];
    return (b.x - a.x) * (at.y - a.y) - (b.y - a.y) * (at.x - a.x);
  });
  return sides.every((it) => it >= 0) || sides.every((it) => it <= 0);
};

/** Voltkit's cuff on its hip smeared into its coat: folded back, the cuff lies
 *  as near the shoulder as the cloth that comes from nothing there. */
describe("a sleeve open at the shoulder", () => {
  for (const pose of ["hip", "belly", "lap", "nut"] as const)
    it(`has its whole cuff with the arm in "${pose}"`, () => {
      const cut = cutFor(armIn(FRONT[pose]), 0),
        whole = pastElbow(cut);
      for (const at of cut.end)
        expect(inside(at, whole), JSON.stringify(at)).toBe(true);
    });
  it("still comes from nothing at the shoulder", () => {
    const cut = cutFor(armIn(FRONT.hip), 0);
    expect(inside(SHOULDER, pastElbow(cut))).toBe(false);
  });
});
