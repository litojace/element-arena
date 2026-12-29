import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { line } from "../../../../champion-redesign/kit";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { riptideBlade } from "./blade";
import { CORAL, FOAM, INK, NAVY } from "./cloth";
import { divingMask } from "./mask";
import { divingClothes } from "./vest";

const LONG = 0.68;
const { front, side, far } = ARM_POSES.tidefin;
/** Close wetsuit sleeves, a pale band round each. */
const sleeves = pairOfSleeves(
  {
    fabric: NAVY,
    ink: INK,
    ease: [2, 2, 1.6],
    crush: 0.5,
    cuff: { fabric: CORAL, share: 0.14, line: CORAL.light },
    worn: (spots) => {
      const { x, y, half, dx, dy } = spots[6],
        w = half + 3;
      const d = `M${(x - dy * w).toFixed(1)} ${(y + dx * w).toFixed(1)}L${(x + dy * w).toFixed(1)} ${(y - dx * w).toFixed(1)}`;
      return line(d, FOAM.deep, 6) + line(d, FOAM.base, 4.2);
    },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);

/**
 * Tidefin "Riptide Ranger": the crew's rescue diver, in a wetsuit and a vest
 * full of air, the mask pushed up and the riptide blade on its back.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [158, 163], longer: 3 },
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, NAVY),
      ...sleeves(view),
      body: { over: (k) => divingClothes(k, dir) },
      backpiece: { keep: "", over: (k) => riptideBlade(k, dir) },
      flame: { keep: "", over: (k) => divingMask(k, dir) },
    };
  },
};
