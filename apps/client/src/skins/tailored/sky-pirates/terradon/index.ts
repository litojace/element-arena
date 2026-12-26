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
          [126, 123, 9],
          [134, 130, 8.2],
          [138, 138, 7.2],
        ],
        wrist: 0.96,
      },
      side: {
        spine: [
          [89, 121, 8.4],
          [79, 125, 8.4],
          [71, 131, 7.8],
          [66, 138, 6.8],
        ],
        wrist: 0.96,
      },
    },
  },
);
const held = stickInPaw(
  "speaking-trumpet",
  { ...PAW, size: 1.1 },
  {
    down: { foot: [61, 164], top: [33, 113], at: [54, 151], wrist: [62, 138] },
    left: { foot: [66, 162], top: [25, 125], at: [57, 153], wrist: [66, 138] },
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
