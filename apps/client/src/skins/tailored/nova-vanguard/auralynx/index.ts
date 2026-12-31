import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { withFlap } from "../kit/shoulder-flap";
import { INDIGO, INK, IVORY, PRISM } from "./cloth";
import { cape, coat } from "./coat";
import { diadem } from "./diadem";
import { armShield } from "./shield";

const LONG = 0.72;
const { front, side, far } = ARM_POSES.auralynx;
const sleeves = pairOfSleeves(
  {
    fabric: INDIGO,
    ink: INK,
    ease: [2.6, 3.2, 4],
    cuff: { fabric: IVORY, share: 0.24, line: PRISM },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);

/**
 * Auralynx "Prism Sentinel": the crew's shield keeper, in a long coat under an
 * ivory tabard, a half cape on one shoulder and a pane of light on the arm.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [163, 167.6], longer: 1 },
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, INDIGO),
      ...withFlap(holding(sleeves(view), armShield(view)), view, cape),
      body: { over: (k) => coat(k, dir) },
      flame: { keep: "", over: (k) => diadem(k, dir) },
    };
  },
};
