import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { stickInPaw } from "../../nova-vanguard/kit/held";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredCostume } from "../../types";
import { bootsOf } from "../kit/boots";
import { GOLD } from "../kit/gold";
import { captainsCap } from "./cap";
import { INK, OXBLOOD, PAW, SLATE, WHITE } from "./cloth";
import { greatcoat } from "./greatcoat";
import { hull } from "./hull";
import { trumpet } from "./trumpet";

const { front, side } = ARM_POSES.terradon;
/** Its arms are thicker than most: the one held out is, too. */
const sleeves = sleevesPawOut(
  {
    fabric: SLATE,
    ink: INK,
    ease: [2.4, 2.8, 3.8],
    cuff: { fabric: OXBLOOD, share: 0.28, line: GOLD.mid },
  },
  {
    front,
    side,
    long: 0.7,
    out: {
      front: {
        spine: [
          [114, 119.6, 8.4],
          [123, 122.2, 9],
          [129, 127.4, 8.2],
          [132, 133.4, 7.2],
        ],
        wrist: 0.96,
      },
      side: {
        spine: [
          [89, 121, 8.4],
          [81.5, 124, 8.4],
          [75.5, 128.5, 7.8],
          [71.8, 133.8, 6.8],
        ],
        wrist: 0.96,
      },
    },
  },
);
const held = stickInPaw(
  "speaking-trumpet",
  PAW,
  {
    down: {
      foot: [66.9, 159.5],
      top: [38.9, 108.5],
      at: [59.9, 146.5],
      wrist: [67.9, 133.5],
    },
    left: {
      foot: [73.3, 155.2],
      top: [32.3, 118.2],
      at: [64.3, 146.2],
      wrist: [71.7, 133.9],
    },
  },
  trumpet,
);

/**
 * Terradon "Ironhull Captain": the ship is its to command, and half of it is
 * on its back: a shell strapped in iron like a hull, with a window in it.
 */
export const TERRADON: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...bootsOf(dir, WHITE, OXBLOOD),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => greatcoat(k, dir) },
      wings: { over: (k) => hull(k, dir) },
      flame: { keep: "", over: (k) => captainsCap(k, dir) },
    };
  },
};
