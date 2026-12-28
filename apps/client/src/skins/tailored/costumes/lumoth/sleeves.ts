import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import { GOLD, INK, JADE, THREAD } from "./cloth";

/** Wide court sleeves that end in the collar's cloth. */
const SLEEVE: SleeveCut = {
  fabric: GOLD,
  ink: INK,
  ease: [2.6, 4.6, 8],
  bow: 3.6,
  cuff: { fabric: JADE, share: 0.2, line: THREAD },
  crush: 0.55,
};
/** Longer than the arm's own cuff line: they fall over the wrist. */
const LONG = 0.72;
const { front, side, far } = ARM_POSES.lumoth;
export const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, LONG),
  near: endingAt(side, LONG),
  far: endingAt(far, LONG),
});
