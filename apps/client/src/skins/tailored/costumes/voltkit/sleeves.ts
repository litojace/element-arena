import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { fabric } from "../../fabric";
import { pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import { BLUE, GOLD, INK } from "./cloth";

const SLEEVE: SleeveCut = {
  fabric: BLUE,
  ink: INK,
  ease: [2.6, 3, 4.6],
  cuff: {
    fabric: fabric("silk", "#24589c", { light: "#7fb7ea" }),
    share: 0.16,
    line: GOLD,
  },
};
const { front, side, far } = ARM_POSES.voltkit;
export const sleeves = pairOfSleeves(SLEEVE, { front, near: side, far });
