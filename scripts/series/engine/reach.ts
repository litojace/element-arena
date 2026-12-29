/** A paw that stays on one spot, whatever the body it belongs to does: how the
 *  arm's two bones (skeleton.ts) must be turned for it. */
import type { Point } from "./arms";
import type { Bones } from "./skeleton";

/** The side of its body an arm is on: 1 for the picture's right. */
export type Side = 1 | -1;
/** Where the end of a bone `long` is that starts at `from`, `turned` as
 *  skeleton.ts counts it, on a body that leans `lean`. */
export function boneEnd(
  from: Point,
  turned: number,
  long: number,
  { lean, out }: { lean: number; out: Side },
): Point {
  const turn = lean - (out * turned * Math.PI) / 180;
  return {
    x: from.x - Math.sin(turn) * long,
    y: from.y + Math.cos(turn) * long,
  };
}
/** How a bone from `from` to `to` is turned: that, the other way round. */
function turnedTo(from: Point, to: Point, on: { lean: number; out: Side }) {
  const turn = Math.atan2(from.x - to.x, to.y - from.y);
  return ((on.lean - turn) * on.out * 180) / Math.PI;
}
/**
 * The two bones of an arm from its shoulder to `spot`, the elbow out to its own
 * side. One too far away is reached for with the arm straight; `short` is what
 * is missing then.
 */
export function bonesTo(
  shoulder: Point,
  spot: Point,
  long: Bones,
  on: { lean: number; out: Side },
): { bones: Bones; short: number } {
  const far = Math.hypot(spot.x - shoulder.x, spot.y - shoulder.y),
    straight = turnedTo(shoulder, spot, on),
    bent =
      (long.upper ** 2 + far ** 2 - long.fore ** 2) / (2 * long.upper * far);
  if (far >= long.upper + long.fore)
    return {
      bones: { upper: straight, fore: straight },
      short: far - long.upper - long.fore,
    };
  const upper =
      straight + (Math.acos(Math.max(-1, Math.min(1, bent))) * 180) / Math.PI,
    elbow = boneEnd(shoulder, upper, long.upper, on);
  return { bones: { upper, fore: turnedTo(elbow, spot, on) }, short: 0 };
}
