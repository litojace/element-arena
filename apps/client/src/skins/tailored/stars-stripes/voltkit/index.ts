import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { onPalm } from "../props/on-palm";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { BLUE, INK, PAW, WHITE } from "./cloth";
import { commsCap } from "./head";
import { carriedPack, suit, toyRocket } from "./suit";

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
const rocket = onPalm("rocket", { fur: PAW.fur, size: 1.14 }, toyRocket, {
  down: { palm: [45, 157], wrist: [66, 136] },
  left: { palm: [49, 157], wrist: [70, 136] },
});

/**
 * Voltkit "Space Ranger": a small astronaut in a white flight suit, its pack
 * on the back and a toy rocket on the palm.
 */
export const VOLTKIT: TailoredCostume = {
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
