import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { stickInPaw } from "../../nova-vanguard/kit/held";
import { withFlap } from "../../nova-vanguard/kit/shoulder-flap";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredCostume } from "../../types";
import { bootsOf } from "../kit/boots";
import { GOLD } from "../kit/gold";
import { INDIGO, INK, PAW, SAIL, STRAP } from "./cloth";
import { cape, coat } from "./coat";
import { spyglass } from "./spyglass";
import { starSight } from "./star-sight";

const { front, side } = ARM_POSES.auralynx;
const sleeves = sleevesPawOut(
  {
    fabric: INDIGO,
    ink: INK,
    ease: [2.6, 3.2, 4.4],
    cuff: { fabric: SAIL, share: 0.3, line: GOLD.mid },
  },
  { front, side, long: 0.68 },
);
const held = stickInPaw(
  "spyglass",
  PAW,
  {
    down: {
      foot: [68.5, 159.9],
      top: [37.5, 104.9],
      at: [60.5, 145.9],
      wrist: [68.5, 133.9],
    },
    left: {
      foot: [71.8, 158],
      top: [29.8, 116],
      at: [62.4, 148],
      wrist: [70.8, 134],
    },
  },
  spyglass,
);

/**
 * Auralynx "Prism Navigator": it finds the way by the stars, a sight on its
 * brow with a prism in it and a spyglass in the paw.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [162, 167], longer: 1, rides: 5 },
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...bootsOf(dir, SAIL, STRAP),
      ...withFlap(holding(sleeves(view), held(view)), view, cape),
      body: { over: (k) => coat(k, dir) },
      flame: { keep: "", over: (k) => starSight(k, dir) },
    };
  },
};
