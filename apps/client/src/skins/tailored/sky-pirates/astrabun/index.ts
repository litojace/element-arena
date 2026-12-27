import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { inMalletPaw } from "../../stars-stripes/props/mallet-paw";
import type { TailoredCostume } from "../../types";
import { bootsOf } from "../kit/boots";
import { sailorCap } from "./cap";
import { INK, MITT, NAVY, WHITE } from "./cloth";
import { middy } from "./middy";
import { moonsail } from "./moonsail";

const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = pairOfSleeves(
  {
    fabric: WHITE,
    ink: INK,
    ease: [2.8, 4, 4.4],
    cuff: { fabric: NAVY, share: 0.2, line: WHITE.base },
    crush: 0.7,
  },
  {
    front: endingAt(hold!, 0.63),
    left: endingAt(front, 0.7),
    near: endingAt(holdSide!, 0.7),
  },
);

/**
 * Astrabun "Moonsail Bosun": it pipes all hands on deck at moonrise, in sailor
 * whites, its mallet a mast with a sail full of moonlight.
 */
export const ASTRABUN: TailoredCostume = {
  heldOff: true,
  earThrough: false,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...bootsOf(dir, WHITE, NAVY),
      ...worn,
      armR: {
        ...inMalletPaw(view, worn.armR, MITT, () => ""),
        under: (k) =>
          inMalletPaw(view, worn.armR, MITT, (at) => moonsail(at)(k)).under!(k),
      },
      body: { over: (k) => middy(k, dir) },
      flame: { keep: "", over: (k) => sailorCap(k, dir) },
    };
  },
};
