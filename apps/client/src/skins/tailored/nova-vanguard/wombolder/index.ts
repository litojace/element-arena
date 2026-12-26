import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { stickInPaw } from "../kit/held";
import { INK, PAW, SLATE, VEST } from "./cloth";
import { hardHat } from "./hard-hat";
import { marshalsVest } from "./vest";
import { wand } from "./wand";

const { front, side } = ARM_POSES.wombolder;
const sleeves = sleevesPawOut(
  {
    fabric: SLATE,
    ink: INK,
    ease: [2.6, 3, 3.2],
    cuff: { fabric: SLATE, share: 0.2, line: VEST.base },
  },
  { front, side, long: 0.62 },
);
const signal = stickInPaw(
  "marshal-wand",
  PAW,
  {
    down: {
      foot: [56, 163],
      top: [32, 108],
      at: [52.2, 153.8],
      wrist: [62, 137],
    },
    left: {
      foot: [61, 164],
      top: [22, 119],
      at: [55, 155.3],
      wrist: [66, 138],
    },
  },
  wand,
);

/**
 * Wombolder "Quake Marshal": it waves the crew's ship in to land and doesn't
 * move an inch, in a deck vest, a hard hat and ear defenders.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, SLATE),
      ...holding(sleeves(view), signal(view)),
      body: { over: (k) => marshalsVest(k, dir) },
      head: { over: (k) => hardHat(k, dir) },
      flame: { keep: "" },
    };
  },
};
