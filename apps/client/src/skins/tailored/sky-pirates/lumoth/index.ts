import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredCostume } from "../../types";
import { bootsOf } from "../kit/boots";
import { hungInPaw } from "../kit/hung-in-paw";
import { lantern } from "./lantern";
import { striped } from "../kit/striped-sleeve";
import { CANVAS, INK, JERSEY, LAMP, PAW, SHOE, STRIPE } from "./cloth";
import { dungarees } from "./dungarees";
import { knitCap } from "./knit-cap";

const { front, side } = ARM_POSES.lumoth;
const sleeves = sleevesPawOut(
  {
    fabric: JERSEY,
    ink: INK,
    ease: [2.4, 3, 3.6],
    cuff: { fabric: JERSEY, share: 0.24, line: STRIPE },
    worn: striped(STRIPE, [4, 6]),
  },
  { front, side, long: 0.66 },
);
const held = hungInPaw(
  "lantern",
  PAW,
  {
    down: { at: [60.5, 137.9], wrist: [69.5, 130.9] },
    left: { at: [61.8, 138], wrist: [71.8, 131] },
  },
  (k) => lantern(k, INK, LAMP),
);

/**
 * Lumoth "Lantern Lookout": it keeps the night watch from the basket, in a
 * striped jersey, canvas dungarees and a wool cap, and signals with its lamp.
 */
export const LUMOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...bootsOf(dir, CANVAS, SHOE),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => dungarees(k, dir) },
      flame: { keep: "", over: (k) => knitCap(k, dir) },
    };
  },
};
