import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { stickInPaw } from "../kit/held";
import { APRON_BEHIND, workClothes } from "./apron";
import { BRASS, COAL, HIDE, INK, PAW } from "./cloth";
import { hammer } from "./hammer";
import { band, mask } from "./mask";

const { front, side } = ARM_POSES.cindrake;
/** Coverall sleeves in long forge gauntlets. */
const sleeves = sleevesPawOut(
  {
    fabric: COAL,
    ink: INK,
    ease: [2.6, 3.4, 5],
    cuff: { fabric: HIDE, share: 0.42, line: BRASS.mid },
  },
  { front, side, long: 0.7 },
);
const held = stickInPaw(
  "hammer",
  PAW,
  {
    down: {
      foot: [68.5, 161.9],
      top: [44.5, 105.9],
      at: [61.5, 145.9],
      wrist: [68.5, 133.9],
    },
    left: {
      foot: [73.9, 156.5],
      top: [38.9, 114.5],
      at: [64.9, 143.5],
      wrist: [70.8, 134],
    },
  },
  hammer,
);

/**
 * Cindrake "Solar Forger": the crew's mechanic. A quilted heat apron over the
 * coverall, the mask turned up off its face and a hammer with a small sun in it.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: APRON_BEHIND,
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, COAL),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => workClothes(k, dir) },
      // In profile the flame rises behind the head: they are before both.
      head: {
        over: (k) => band(dir) + (dir === "left" ? mask(k, dir) : ""),
      },
      ...(dir === "down" && { flame: { over: (k) => mask(k, dir) } }),
    };
  },
};
