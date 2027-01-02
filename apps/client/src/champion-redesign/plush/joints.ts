import type { Redesign } from "../registry";

type Point = readonly [number, number];
/**
 * Where a champion's limbs grow from the body (art units, on the viewer's
 * right, or facing left in profile). The rig turns each layer about its
 * joint, so a joint off the shoulder swings the arm away from the body.
 */
export interface Roots {
  arm?: Point;
  leg?: Point;
  tail?: Point;
  /** In profile, where it differs. */
  side?: {
    arm?: Point;
    farArm?: Point;
    legs?: readonly [Point, Point];
    tail?: Point;
  };
  /** From behind, for a tail that is not the front's mirrored. */
  backTail?: Point;
}
const mirror = ([x, y]: Point): [number, number] => [200 - x, y];
const at = ([x, y]: Point): [number, number] => [x, y];

/**
 * From the front and from behind, where an arm that hangs from under the torso
 * comes out from under it (Redesign.armsUnder): it turns about this point, and
 * its raised drawing starts there.
 */
export const UNDER_SHOULDER: Point = [121, 124];
/** Where a raised arm is drawn from, and the sleeve on it (raised-arm.ts,
 *  skins/tailored/arms-in.ts): one place, or the paw stands beside its cuff. */
export const RAISED_FROM: { front: Point; side: Point } = {
  front: UNDER_SHOULDER,
  side: [105, 126],
};

/** The rig's joints for a champion of direction A; unnamed ones are the shared figure's. */
export function jointsOf({
  arm = [116, 126],
  leg = [117, 152],
  tail = [108, 156],
  side = {},
  backTail = mirror(tail),
}: Roots = {}): Redesign["pivots"] {
  const limbs = {
    armL: mirror(arm),
    armR: at(arm),
    legL: mirror(leg),
    legR: at(leg),
  };
  const near = side.arm ?? [105, 126];
  const [legL, legR] = side.legs ?? [
    [88, 152],
    [112, 152],
  ];
  return {
    down: { ...limbs, tail: at(tail) },
    left: {
      armL: at(side.farArm ?? near),
      armR: at(near),
      legL: at(legL),
      legR: at(legR),
      tail: at(side.tail ?? tail),
    },
    up: { ...limbs, tail: at(backTail) },
  };
}
