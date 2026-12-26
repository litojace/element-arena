import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { stickInPaw } from "../kit/held";
import { keepersCap } from "./cap";
import { BRASS, CREAM, INK, PAW, TEAL } from "./cloth";
import { keepersCoat } from "./coat";
import { lampStaff } from "./lamp";

const { front, side } = ARM_POSES.lumoth;
const sleeves = sleevesPawOut(
  {
    fabric: TEAL,
    ink: INK,
    ease: [2.6, 3.8, 5],
    cuff: { fabric: CREAM, share: 0.24, line: BRASS.mid },
  },
  { front, side, long: 0.66 },
);
const staff = stickInPaw(
  "lamp-staff",
  PAW,
  {
    down: {
      foot: [70.3, 161.8],
      top: [38.3, 99.8],
      at: [63.3, 145.2],
      wrist: [67.5, 134.9],
    },
    left: {
      foot: [73.6, 160.2],
      top: [25.6, 111],
      at: [63.2, 146.6],
      wrist: [69.8, 135],
    },
  },
  lampStaff,
);

/**
 * Lumoth "Lumen Warden": the crew's light keeper, in a coat that widens like a
 * bell under a scalloped cape, and the lamp it never lets go out.
 */
export const LUMOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, TEAL),
      ...holding(sleeves(view), staff(view)),
      body: { over: (k) => keepersCoat(k, dir) },
      flame: { keep: "", over: (k) => keepersCap(k, dir) },
    };
  },
};
