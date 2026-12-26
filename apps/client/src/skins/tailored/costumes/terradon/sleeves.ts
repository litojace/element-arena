import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import { GOLD, INK, NAVY, THREAD } from "./cloth";

/** Narrow sleeves, as a man's gown has, their ends turned back in gold. */
const SLEEVE: SleeveCut = {
  fabric: NAVY,
  ink: INK,
  ease: [2.4, 2.6, 3.4],
  cuff: { fabric: GOLD, share: 0.16, line: THREAD },
  crush: 0.7,
};
/** Down to the wrist, past the arms' own cuff line. */
const LONG = 0.76;
const { front, side, far } = ARM_POSES.terradon;
export const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, LONG),
  near: endingAt(side, LONG),
  far: endingAt(far, LONG),
});
