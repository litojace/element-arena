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
  PAW,
  {
    down: { at: [58.5, 138.9], wrist: [67.5, 127.9] },
    left: { at: [60.8, 140], wrist: [71.8, 128] },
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
