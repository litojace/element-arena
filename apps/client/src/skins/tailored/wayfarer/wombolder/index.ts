import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { TailoredCostume } from "../../types";
import { jacket, turnedUpSleeves, type Jacket } from "../kit/jacket";
import { neckerchief } from "../kit/neckerchief";
import { trailHat, type TrailHat } from "../kit/trail-hat";

const INK = "#351f0f";
const { front, side: near, far } = ARM_POSES.wombolder;
const sleeves = turnedUpSleeves(INK, { front, near, far }, 0.54);
const JACKET: Jacket = {
  ink: INK,
  hem: 153,
  wide: [35, 34],
  buttons: [142],
  pockets: {
    down: [
      [-0.5, 143],
      [0.5, 143],
    ],
    left: [[0.62, 143]],
  },
};
const HAT: TrailHat = { head: "wombolder", y: 58, crown: 22, brim: [6.5, 8] };

/**
 * Wombolder "Canyon Explorer": a jacket with pockets for every stone worth
 * keeping, and a soft hat that has seen more rain than the canyon has.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => jacket(k, dir, JACKET) + neckerchief(k, dir, INK) },
      flame: { keep: "", over: (k) => trailHat(k, dir, HAT) },
    };
  },
};
