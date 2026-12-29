import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TailoredCostume } from "../../types";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { divingCap } from "./cap";
import { PINK, TEAL } from "./cloth";
import { hull } from "./hull";
import { heldPaddle } from "./paddle";

const LONG = 0.72;
const { front, side, far } = ARM_POSES.tidefin;
const sleeves = jointed(
  pairOfSleeves(robotSleeve(TEAL, { trim: PINK.base }), {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  }),
  TEAL,
  side,
);

/**
 * Tidefin "Hydro Frame": a little submarine that walks, with a porthole, a
 * screw on its back and a paddle for a blade.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [166.4, 171], rides: 6 },
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...boots(dir, TEAL),
      ...sleeves(view),
      body: { over: (k) => hull(k, dir) },
      backpiece: { keep: "", over: (k) => heldPaddle(k, dir) },
      flame: { keep: "", over: (k) => divingCap(k, dir) },
    };
  },
};
