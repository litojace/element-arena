/** Pyranda with its bag under one arm: a pose that needs both paws keeps only
 *  the far one, or from the front the one on the viewer's right. */
import type { LinePose } from "./line-pose";

const FREE = {
  ...{ left: "armL", right: "armL", down: "armR", up: "armR" },
} as const;
export const withBag = (pose: LinePose["pose"]): LinePose["pose"] => ({
  ...{ ...pose, bag: true },
  arms: pose.arms?.filter(({ arm }) => arm === FREE[pose.facing]),
});
