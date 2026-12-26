import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredCostume } from "../../types";
import { bootsOf } from "../kit/boots";
import { GOLD } from "../kit/gold";
import { hungInPaw } from "../kit/hung-in-paw";
import { balloonAnchor } from "./balloon-anchor";
import { HIDE, INK, NAVY, OILSKIN, PAW } from "./cloth";
import { oilskinHat } from "./oilskin-hat";
import { peaCoat } from "./pea-coat";

const { front, side } = ARM_POSES.wombolder;
const sleeves = sleevesPawOut(
  {
    fabric: NAVY,
    ink: INK,
    ease: [2.6, 3, 3.4],
    cuff: { fabric: NAVY, share: 0.24, line: GOLD.mid },
  },
  { front, side, long: 0.62 },
);
const held = hungInPaw(
  "balloon-anchor",
  { ...PAW, size: 1.1 },
  {
    down: { at: [50, 141], wrist: [61, 134] },
    left: { at: [53, 142], wrist: [66, 135] },
  },
  balloonAnchor,
);

/**
 * Wombolder "Anchor Warden": where it drops the anchor, the ship stays; sand
 * on its belt for when they want to go up again.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...bootsOf(dir, NAVY, OILSKIN, HIDE),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => peaCoat(k, dir) },
      head: { over: (k) => oilskinHat(k, dir) },
      flame: { keep: "" },
    };
  },
};
