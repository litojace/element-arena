import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import { INK, PINK } from "./cloth";

/** Long and a little wide at the end, for the breeze. */
const SLEEVE: SleeveCut = {
  fabric: PINK,
  ink: INK,
  ease: [2.4, 2.4, 5],
  cuff: { fabric: PINK, share: 0.12, line: PINK.light },
};
const { front, side, far } = ARM_POSES.pangrove;
export const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, 0.62),
  near: endingAt(side, 0.64),
  far,
});
