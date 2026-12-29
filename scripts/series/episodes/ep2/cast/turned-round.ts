/** A pose drawn facing left, facing right: the box is on its other side. */
import type { LinePose } from "./line-pose";
import { facingRight } from "./strides";

export function turnedRound({
  legs,
  box,
  ...pose
}: LinePose["pose"]): LinePose["pose"] {
  if (pose.facing !== "left")
    throw new Error(`Only a pose facing left is turned round: ${pose.facing}`);
  return {
    ...{ ...pose, facing: "right" },
    legs: legs && facingRight(legs),
    box:
      box && !box.onHead
        ? {
            ...{ ...box, x: -box.x, tip: box.tip && -box.tip },
            turned: box.turned && -box.turned,
          }
        : box,
  };
}
