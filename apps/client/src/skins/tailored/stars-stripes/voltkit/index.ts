import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { onPalm } from "../props/on-palm";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { BLUE, INK, PAW, WHITE } from "./cloth";
import { commsCap } from "./head";
import { carriedPack, PACK_PAD, suit, toyRocket } from "./suit";

const { front, side } = ARM_POSES.voltkit;
const sleeves = sleevesPawOut(
  {
    fabric: WHITE,
    ink: INK,
    ease: [2.6, 3.4, 3.6],
    cuff: { fabric: BLUE, share: 0.16, line: "#ffffff" },
  },
  { front, side, long: 0.66 },
);
const rocket = onPalm("rocket", PAW, toyRocket, {
  down: { palm: [58.1, 145.3], wrist: [72.5, 130.9] },
  left: { palm: [63.7, 142.8], wrist: [75.8, 131] },
});

/**
 * Voltkit "Space Ranger": a small astronaut in a white flight suit, its pack
 * on the back and a toy rocket on the palm.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: PACK_PAD,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, WHITE),
      ...holding(sleeves(view), rocket(view)),
      body: {
        ...(dir === "left" && { under: (k) => carriedPack(k, dir) }),
        over: (k) => suit(k, dir) + (dir === "up" ? carriedPack(k, dir) : ""),
      },
      head: { over: (k) => commsCap(k, dir) },
      flame: { keep: "" },
    };
  },
};
