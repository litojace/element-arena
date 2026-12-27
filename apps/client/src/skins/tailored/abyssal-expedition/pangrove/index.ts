import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { DARK, INK, KELP } from "./cloth";
import { hatchShield } from "./hatch-shield";
import { kelpCap, tunic } from "./kelp";

const { front, side } = ARM_POSES.pangrove;
const sleeves = sleevesPawOut(
  {
    fabric: KELP,
    ink: INK,
    ease: [2.8, 3.2, 3.4],
    cuff: { fabric: DARK, share: 0.22, line: DARK.light },
  },
  { front, side, long: 0.56 },
);

/**
 * Pangrove "Kelp Bulwark": it guards the crew's camp in a tunic and cap woven
 * from kelp, behind the round bronze hatch of a boat long gone.
 */
export const PANGROVE: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, DARK),
      ...holding(sleeves(view), hatchShield(view)),
      body: { over: (k) => tunic(k, dir) },
      flame: { keep: "", over: (k) => kelpCap(k, dir) },
    };
  },
};
