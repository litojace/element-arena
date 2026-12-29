import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { hungInPaw } from "../kit/hung-in-paw";
import { striped } from "../kit/striped-sleeve";
import { BRICK, CREAM, INK, PAW, STRIPE } from "./cloth";
import { harness, SASH_END } from "./harness";
import { headband } from "./headband";
import { ropeCoil } from "./rope-coil";

const { front, side } = ARM_POSES.coilemur;
/** They end above the coils it wears on its arms. */
const sleeves = sleevesPawOut(
  {
    fabric: CREAM,
    ink: INK,
    ease: [2.2, 2.6, 2.8],
    cuff: { fabric: CREAM, share: 0.22, line: STRIPE },
    worn: striped(STRIPE, [4, 7], 2.5),
  },
  { front, side, long: 0.4 },
);
const held = hungInPaw(
  "rope-coil",
  PAW,
  {
    down: { at: [60.5, 137.9], wrist: [69.5, 129.9] },
    left: { at: [61.8, 138], wrist: [71.8, 130] },
  },
  ropeCoil,
);

/**
 * Coilemur "Rigging Runner": it runs the ropes under the balloon, barefoot, in
 * a climbing harness with a coil of line always ready.
 */
export const COILEMUR: TailoredCostume = {
  overTail: SASH_END,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, BRICK),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => harness(k, dir) },
      flame: { keep: "", over: (k) => headband(k, dir) },
    };
  },
};
