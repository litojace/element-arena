/** A paw that stays on one spot, whatever the body it belongs to does: how the
 *  arm's two bones (skeleton.ts) must be turned for it. */
import type { Point } from "./arms";
import type { Bones } from "./skeleton";
import { clamp, mix } from "./time";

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
/** How an arm's bones are turned for its paw's spot. */
export interface Reach {
  bones: Bones;
  /** How far the paw stays from it. */
  short: number;
  /** How long the arm looks from here, as a share of itself. */
  looks: number;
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
): Reach {
  const far = Math.hypot(spot.x - shoulder.x, spot.y - shoulder.y),
    straight = turnedTo(shoulder, spot, on),
    bent =
      (long.upper ** 2 + far ** 2 - long.fore ** 2) / (2 * long.upper * far);
  if (far >= long.upper + long.fore)
    return {
      bones: { upper: straight, fore: straight },
      ...{ short: far - long.upper - long.fore, looks: 1 },
    };
  const upper =
      straight + (Math.acos(Math.max(-1, Math.min(1, bent))) * 180) / Math.PI,
    elbow = boneEnd(shoulder, upper, long.upper, on);
  return {
    bones: { upper, fore: turnedTo(elbow, spot, on) },
    ...{ short: 0, looks: 1 },
  };
}

/** The same reach with its elbow on the other side of the line to the spot: of
 *  an arm that carries its body, on all fours. */
export function foldedBack(
  shoulder: Point,
  spot: Point,
  reach: Reach,
  on: { lean: number; out: Side },
): Reach {
  const straight = turnedTo(shoulder, spot, on),
    { upper, fore } = reach.bones;
  return {
    ...reach,
    bones: { upper: 2 * straight - upper, fore: 2 * straight - fore },
  };
}

/** An arm that reaches toward us onto a lid is seen from its end. It looks as
 *  much shorter as it must for its elbow to stay bent: from shoulder to paw it
 *  goes `bent` of its length; but it looks no shorter than `least` of itself.
 *  Farther than `near` it straightens little by little, to `most` and no
 *  further: quite straight, its elbow would spring from side to side. */
const TOWARD_US = {
  near: 0.86,
  bent: 0.955,
  most: 0.985,
  least: 0.76,
} as const;
/** How much of its length it goes, by how far the spot is, as a share of all. */
function stretched(far: number) {
  const { near, bent, most } = TOWARD_US;
  return mix(bent, most, clamp((far - near) / (most - near)));
}
/** The same for such an arm. */
export function bonesOnto(
  shoulder: Point,
  spot: Point,
  long: Bones,
  on: { lean: number; out: Side },
): Reach {
  const whole = long.upper + long.fore,
    way = { x: spot.x - shoulder.x, y: spot.y - shoulder.y },
    far = Math.hypot(way.x, way.y),
    goes = Math.min(far, whole * TOWARD_US.most),
    share = goes / (far || 1),
    looks = Math.max(TOWARD_US.least, goes / (whole * stretched(goes / whole))),
    { bones } = bonesTo(
      shoulder,
      { x: shoulder.x + way.x * share, y: shoulder.y + way.y * share },
      { upper: long.upper * looks, fore: long.fore * looks },
      on,
    );
  return { bones, short: far - goes, looks };
}
