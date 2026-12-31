import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TailoredCostume } from "../../types";
import { bootsOf } from "../kit/boots";
import { GOLD } from "../kit/gold";
import { bicorne } from "./bicorne";
import { BOOT, INK, NAVY, WHITE } from "./cloth";
import { cutlassLoop, wornCutlass } from "./cutlass";
import { epaulettes, tailcoat, tails } from "./tailcoat";

const LONG = 0.7;
const { front, side, far } = ARM_POSES.tidefin;
const sleeves = pairOfSleeves(
  {
    fabric: NAVY,
    ink: INK,
    ease: [2.4, 2.8, 3.6],
    cuff: { fabric: WHITE, share: 0.26, line: GOLD.mid },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);

/**
 * Tidefin "Tide Admiral": it commands the fleet from the quarterdeck, in a
 * coat with tails, gold on its shoulders and its hat worn athwart.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [171, 174.2], from: 158 },
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...bootsOf(dir, WHITE, BOOT),
      ...sleeves(view),
      body: {
        ...(dir !== "up" && { under: (k) => tails(k, dir) }),
        over: (k) => tailcoat(k, dir),
      },
      shoulder: {
        over: (k) =>
          cutlassLoop(dir) + (dir === "up" ? "" : epaulettes(k, dir)),
      },
      backpiece: { keep: "", over: (k) => wornCutlass(k, dir) },
      flame: { keep: "", over: (k) => bicorne(k, dir) },
    };
  },
};
