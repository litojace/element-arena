import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { onPalm } from "../../stars-stripes/props/on-palm";
import type { TailoredCostume } from "../../types";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { surveyorBody, TAIL_PLATE } from "./body";
import { PAW, PEARL, PERIWINKLE } from "./cloth";
import { prism } from "./prism";
import { visor } from "./visor";

const { front, side } = ARM_POSES.auralynx;
const sleeves = jointed(
  sleevesPawOut(robotSleeve(PERIWINKLE), {
    front,
    side,
    long: 0.7,
  }),
  PERIWINKLE,
  side,
);
const held = onPalm(
  "prism",
  PAW,
  prism,
  {
    down: { palm: [57.5, 146.5], wrist: [68.5, 133.9] },
    left: { palm: [61.4, 147], wrist: [70.8, 134] },
  },
  { size: 0.86 },
);

/**
 * Auralynx "Prism Mech": a surveyor robot, a level across its chest, its visor
 * turned up and the prism it measures light with on its palm.
 */
export const AURALYNX: TailoredCostume = {
  overTail: TAIL_PLATE,
  whole: true,
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...boots(dir, PEARL),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => surveyorBody(k, dir) },
      flame: { keep: "", over: (k) => visor(k, dir) },
    };
  },
};
