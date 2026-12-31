import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { cap } from "./cap";
import { BASALT, INK } from "./cloth";
import { robe } from "./robe";

/** Its sleeves are cut from the same stone, thick at the end. */
const SLEEVE: SleeveCut = {
  fabric: BASALT,
  ink: INK,
  ease: [2.4, 3.2, 3.6],
  cuff: { fabric: BASALT, share: 0.2 },
  crush: 0.35,
};
const { front, side, far } = ARM_POSES.terradon;
const LONG = 0.66;
const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, LONG),
  near: endingAt(side, LONG),
  far: endingAt(far, LONG),
});

/**
 * Terradon "Dol Hareubang": Jeju's stone grandfather, a robe of porous basalt
 * with its two carved hands, the round stone cap, moss and a tangerine.
 */
export const TERRADON: TailoredCostume = {
  ownCrest: true,
  dress: (view) => ({
    ...sleeves(view),
    body: { over: robe(view.dir) },
    hat: { over: cap(view.dir) },
  }),
};
