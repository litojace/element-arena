import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TailoredCostume } from "../../types";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { ASH_DOOR, boiler } from "./boiler";
import { BRASS, RED } from "./cloth";
import { boilerHelmet } from "./helmet";

const LONG = 0.72;
const { front, left, side, far } = ARM_POSES.cindrake;
const sleeves = jointed(
  pairOfSleeves(robotSleeve(RED, { trim: BRASS.base }), {
    front: endingAt(front, LONG),
    left: endingAt(left, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  }),
  RED,
  side,
);

/**
 * Cindrake "Reactor": a boiler robot, its fire behind a barred window in its
 * chest, a gauge on its side and a flue up its back.
 */
export const CINDRAKE: TailoredCostume = {
  whole: true,
  overTail: ASH_DOOR,
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...boots(dir, RED),
      ...sleeves(view),
      body: { over: (k) => boiler(k, dir) },
      head: { over: (k) => boilerHelmet(k, dir) },
      flame: { keep: "" },
    };
  },
};
