import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { BRASS } from "../../props/clockwork";
import type { SleeveCut } from "../../sleeve";
import { BAMBOO, INK } from "./cloth";

/** The haori's wide sleeves, edged in gold thread. */
const SLEEVE: SleeveCut = {
  fabric: BAMBOO,
  ink: INK,
  ease: [2.6, 4.2, 7],
  cuff: { fabric: BAMBOO, share: 0.18, line: BRASS.base },
  bow: 3.4,
  crush: 0.6,
};
const LONG = 0.66;
const { front, left, side, far } = ARM_POSES.coilemur;
export const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, LONG),
  left: endingAt(left, LONG),
  near: endingAt(side, LONG),
  far: endingAt(far, LONG),
});
