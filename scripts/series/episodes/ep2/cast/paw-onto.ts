/** A paw of episode 2's cast that stays on a spot of the room, whatever its body
 *  does: what it takes, carries or sets down has no jump in its way. */
import { resting } from "../../../engine/arm-poses";
import type { ArmPose } from "../../../engine/arms";
import type { Point } from "../../../engine/perspective";
import { lands, type Lens, type Place } from "../kitchen/lens";
import { SHEET } from "./sheet";

/** So far to the picture's right and up, in meters where it is. */
export interface Aside {
  right: number;
  up: number;
}
export const plus = (a: Aside, b: Aside): Aside => ({
  right: a.right + b.right,
  up: a.up + b.up,
});
export const minus = (a: Aside, b: Aside): Aside => ({
  right: a.right - b.right,
  up: a.up - b.up,
});
/** How `spot` is seen from the feet of whoever stands at `stands`. */
export function fromItsFeet(lens: Lens, stands: Place, spot: Place): Aside {
  const [feet, there] = [stands, spot].map((it) => lands(lens, it));
  return {
    right: (there.x - feet.x) / feet.size,
    up: (feet.y - there.y) / feet.size,
  };
}
/** The same spot in the place's units, as its own drawing has them. */
export const spotOf = ({ right, up }: Aside): Point => [
  (SHEET.wide / 2 + right) * SHEET.dense,
  (SHEET.foot - up) * SHEET.dense,
];
export const asideOf = ([x, y]: Point): Aside => ({
  right: x / SHEET.dense - SHEET.wide / 2,
  up: SHEET.foot - y / SHEET.dense,
});
/** The middle of its paw, so far from its feet; `much` below 1 is on the way. */
export const pawAt = (pose: ArmPose, spot: Aside, much = 1): ArmPose =>
  much > 0 ? resting(pose, spotOf(spot), much) : pose;
