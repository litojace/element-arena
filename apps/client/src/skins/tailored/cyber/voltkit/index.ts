import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { onPalm } from "../../stars-stripes/props/on-palm";
import type { TailoredCostume } from "../../types";
import { boots, jointed, robotSleeve } from "../props/limbs";
import { battery } from "./battery";
import { courierBody, MUDGUARD } from "./body";
import { CREAM, GOLD, PAW } from "./cloth";
import { courierHelmet } from "./helmet";

const { front, side } = ARM_POSES.voltkit;
const sleeves = jointed(
  sleevesPawOut(robotSleeve(GOLD), { front, side, long: 0.7 }),
  GOLD,
  side,
);
const delivery = onPalm(
  "battery",
  PAW,
  battery,
  {
    down: { palm: [58.9, 146.1], wrist: [68.5, 133.9] },
    left: { palm: [63.5, 142.6], wrist: [70.8, 134] },
  },
  { size: 0.88 },
);

/**
 * Voltkit "Arc Unit": a courier robot with a letterbox in its chest and doors
 * in its back like a van's, a fresh battery on its palm.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: MUDGUARD,
  whole: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...boots(dir, CREAM),
      ...holding(sleeves(view), delivery(view)),
      body: { over: (k) => courierBody(k, dir) },
      head: { over: (k) => courierHelmet(k, dir) },
      flame: { keep: "" },
    };
  },
};
