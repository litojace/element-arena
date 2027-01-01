/** Pyranda with its bag under one arm: a pose that needs both paws keeps only
 *  the far one, or from the front the one on the viewer's right, unless a scene
 *  has its bag under that one. */
import type { ArmPart } from "../../../engine/arms";
import type { LinePose } from "./line-pose";

const FREE: Record<LinePose["pose"]["facing"], ArmPart> = {
  ...{ left: "armL", right: "armL", down: "armR", up: "armR" },
};
export const withBag = (
  pose: LinePose["pose"],
  free: ArmPart = FREE[pose.facing],
): LinePose["pose"] => ({
  ...{ ...pose, bag: true },
  arms: pose.arms?.filter(({ arm }) => arm === free),
});
