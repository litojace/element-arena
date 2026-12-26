import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { BEAM, CLAY, INK, WHITE } from "./cloth";
import { coat } from "./coat";
import { roof } from "./roof";

const { front, side, far } = ARM_POSES.pangrove;
const LONG = 0.62;
const sleeves = pairOfSleeves(
  {
    fabric: CLAY,
    ink: INK,
    ease: [2.6, 4.2, 5],
    cuff: { fabric: BEAM, share: 0.18, line: WHITE.light },
    crush: 0.6,
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/**
 * Pangrove "Hanok": a walking house. A roof of gray tiles with lifted eaves
 * for a hat, a wind chime under one corner, and lit paper doors on its coat.
 */
export const PANGROVE: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...roof(view),
    ...sleeves(view),
    ...trousersOf(view.dir, WHITE),
    body: { over: coat(view) },
  }),
};
