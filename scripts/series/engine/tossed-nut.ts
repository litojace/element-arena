/** A chestnut thrown from a paw into the bag that stands there: up a little,
 *  down onto the heap, and in among the others. */
import type { ArmPose, HeldNut, Point } from "./arms";
import { clamp, mix } from "./time";

export interface TossedNut {
  /** The arm that throws it, as it is when it lets go, and what it held. */
  from: ArmPose;
  nut: HeldNut;
  /** How far it has flown, and then how far it has sunk in: 0 to 1 each. */
  flies: number;
  settles: number;
}

/** How high over the straight way it goes at most, of that way's own drop. */
const RISES = 0.48;
/** It goes up beside the cheek there before it comes in under the chin. */
const COMES_IN = 2.2;
/** Once round, in the air. */
const TUMBLES = 2 * Math.PI;
/** It is in as soon as so much of its settling is over; the bag's paper goes
 *  on a little longer. */
const IN_BY = 0.45;

/** Where its foot is, and how it is turned: from the paw at `from` onto the
 *  heap's top at `top`, and down to `inside`, behind the nuts in front. */
export function tossedAt(
  { flies, settles }: Pick<TossedNut, "flies" | "settles">,
  from: Point,
  top: Point,
  inside: number,
): Point & { turn: number } {
  const high = 4 * RISES * Math.max(0, top.y - from.y) * flies * (1 - flies);
  return {
    x: mix(from.x, top.x, flies ** COMES_IN),
    y:
      mix(from.y, top.y, flies) -
      high +
      (inside - top.y) * clamp(settles / IN_BY),
    turn: TUMBLES * flies,
  };
}
/** How much lower the bag is for it, of its height: down, up past where it
 *  was, and at rest again. */
const GIVES = 0.12;
export const givesBy = (settles: number) =>
  GIVES * Math.sin(2 * Math.PI * settles) * (1 - settles);
