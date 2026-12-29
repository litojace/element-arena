import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves, RAISED } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { beachShirt } from "./beach-shirt";
import { CREAM, INK, SHIRT_CLOTH, SHORTS } from "./cloth";
import { shades } from "./shades";
import { sling, surfboard } from "./surfboard";

/** Short, wide sleeves. */
const SHORT = 0.44;
const { front, side, far } = ARM_POSES.tidefin;
const sleeves = pairOfSleeves(
  {
    fabric: SHIRT_CLOTH,
    ink: INK,
    ease: [3, 4.2, 5],
    crush: 0,
    cuff: { fabric: SHIRT_CLOTH, share: 0.2, line: CREAM },
  },
  {
    front: endingAt(front, SHORT),
    near: endingAt(side, SHORT),
    far: endingAt(far, SHORT),
    raised: {
      front: endingAt(RAISED.front, 0.46),
      near: endingAt(RAISED.near, 0.46),
    },
  },
);

/**
 * Tidefin "Malibu Surfer": in a loud beach shirt and board shorts, shades up
 * and the board on its back.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [157, 162], longer: 2.6, level: true },
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, SHORTS, true),
      ...sleeves(view),
      body: { over: (k) => beachShirt(k, dir) + sling(dir) },
      backpiece: { keep: "", over: (k) => surfboard(k, dir) },
      flame: { keep: "", over: (k) => shades(k, dir) },
    };
  },
};
