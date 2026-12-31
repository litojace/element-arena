import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import { BROWN, FIGURE, INK } from "./cloth";

/** Narrow, so that they stay off the string. */
const SLEEVE: SleeveCut = {
  fabric: BROWN,
  ink: INK,
  ease: [2.4, 2.4, 3],
  cuff: { fabric: BROWN, share: 0.12, line: FIGURE },
  crush: 0.7,
};
/** To the wrist, over the coils it wears on its arms. */
const LONG = 0.74;
const { front, left, side, far } = ARM_POSES.coilemur;
export const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, LONG),
  left: endingAt(left, LONG),
  near: endingAt(side, LONG),
  far: endingAt(far, LONG),
});
