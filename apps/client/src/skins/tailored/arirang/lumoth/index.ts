import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import type { TailoredCostume } from "../../types";
import { GOLD, INK, JADE, RED } from "./cloth";
import { dress } from "./dress";
import { headwear } from "./headwear";

/** The jacket's sleeves, curved below like a fish's belly, red at their ends. */
const SLEEVE: SleeveCut = {
  fabric: JADE,
  ink: INK,
  ease: [2.6, 5.4, 4.2],
  cuff: { fabric: RED, share: 0.22, line: GOLD.base },
  bow: 3.4,
  crush: 0.55,
};
const { front, side } = ARM_POSES.lumoth;
const LONG = 0.7;
const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, LONG),
  near: endingAt(side, LONG),
});

/**
 * Lumoth "Cheongsa Chorong": a jade jacket and a long blue skirt, and on each
 * antenna the red and blue silk lantern of a wedding night.
 */
export const LUMOTH: TailoredCostume = {
  ownCrest: true,
  ownRight: true,
  dress: (view) => ({
    ...sleeves(view),
    ...headwear(view.dir),
    body: { over: dress(view) },
  }),
};
