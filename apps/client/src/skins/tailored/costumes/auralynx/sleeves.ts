import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import { BAND, BLUE, INK, THREAD } from "./cloth";
import { cuffCloud } from "./clouds";

/** Wide and straight, to the wrist, the cuff sewn through like the band. */
const SLEEVE: SleeveCut = {
  fabric: BLUE,
  ink: INK,
  ease: [2.6, 3.6, 5.2],
  cuff: { fabric: BAND, share: 0.18, line: THREAD },
  worn: cuffCloud,
};
const { front, side, far } = ARM_POSES.auralynx;
export const sleeves = pairOfSleeves(SLEEVE, { front, near: side, far });
