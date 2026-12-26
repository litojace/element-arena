import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import { BROWN, INK } from "./cloth";

/** Rolled up past the elbow for the work, in one thick turn. */
const SLEEVE: SleeveCut = {
  fabric: BROWN,
  ink: INK,
  ease: [2.4, 2.8, 3.8],
  cuff: { fabric: BROWN, share: 0.24, line: BROWN.light },
  crush: 0.5,
};
const ROLLED = 0.5;
const { front, side, far } = ARM_POSES.wombolder;
export const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, ROLLED),
  near: endingAt(side, ROLLED),
  far: endingAt(far, ROLLED),
});
