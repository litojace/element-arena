import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { group } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { TailoredCostume } from "../../types";
import { jacket, turnedUpSleeves, type Jacket } from "../kit/jacket";
import { neckerchief } from "../kit/neckerchief";
import { trailHat, type TrailHat } from "../kit/trail-hat";
import { daisy } from "./daisy";

const INK = "#3c2513";
const { front, side: near } = ARM_POSES.mossloth;
const sleeves = turnedUpSleeves(INK, { front, near }, 0.6);
/** Long as a smock: it was already on this morning, and yesterday. */
const COAT: Jacket = {
  ink: INK,
  hem: 159,
  wide: [38, 36],
  buttons: [139, 146, 153],
};
/** How far round the band its daisy is tucked, on its left. */
const DAISY: Record<RedesignView, number> = { down: 0.56, left: 0.3, up: -0.7 };
const HAT: TrailHat = {
  head: "mossloth",
  y: 62,
  crown: 19,
  brim: [8, 8],
  worn: (_, on, dir) => {
    const { x, y } = on.spot(DAISY[dir], 59);
    return group(daisy(INK), `translate(${x} ${y}) rotate(12)`);
  },
};

/**
 * Mossloth "Mossy Rambler": a long coat, a daisy in a soft hat, and all the time in the
 * world to get there.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => jacket(k, dir, COAT) + neckerchief(k, dir, INK) },
      flame: { keep: "", over: (k) => trailHat(k, dir, HAT) },
    };
  },
};
