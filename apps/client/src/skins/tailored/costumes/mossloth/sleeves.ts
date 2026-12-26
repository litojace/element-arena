import { dot, type SpinePoint } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import {
  endingAt,
  pairOfSleeves,
  type SleevedArm,
} from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import type { TailorView } from "../../types";
import { GAUZE, INK, WHITE } from "./cloth";

/** Where the brush once touched the white, near the cuff's outer end. */
const stain = ({ x, y, half }: SpinePoint) =>
  dot(x + half * 0.42, y - 0.4, 2.1, 1.5, INK) +
  dot(x + half * 0.08, y + 1.2, 0.9, 0.8, INK);
/** Wide and hanging, the white tunic's sleeve a little longer than the gauze. */
const SLEEVE: SleeveCut = {
  fabric: GAUZE,
  ink: INK,
  ease: [2.6, 4, 7.4],
  cuff: { fabric: WHITE, share: 0.2, line: GAUZE.light, worn: stain },
  bow: 3.4,
  crush: 0.6,
};
const LONG = 0.78;
const { front, side } = ARM_POSES.mossloth;
/** The arm with the brush, as it rests, and the one bent to hold the word up. */
const WRITES = endingAt(front, LONG);
export const HOLDS_UP: Record<"front" | "side", SleevedArm> = {
  front: {
    spine: [
      [112, 119.6, 6.4],
      [123, 121.6, 7.6],
      [134, 126, 7.2],
      [142, 134.6, 6.2],
    ],
    wrist: 1,
  },
  side: {
    spine: [
      [86, 119, 6.4],
      [77, 121.6, 7],
      [67.4, 126.4, 6.8],
      [61.4, 134.6, 5.6],
    ],
    wrist: 1,
  },
};
const facing = pairOfSleeves(SLEEVE, {
    front: WRITES,
    left: HOLDS_UP.front,
    near: endingAt(side, LONG),
    far: HOLDS_UP.side,
  }),
  /** From behind, the word is on the viewer's right. */
  away = pairOfSleeves(SLEEVE, {
    front: HOLDS_UP.front,
    left: WRITES,
    near: endingAt(side, LONG),
  });
export const sleeves = (view: TailorView) =>
  (view.dir === "up" ? away : facing)(view);
