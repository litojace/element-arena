import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { CRIMSON, GOLD, INK, JADE, WHITE } from "./cloth";
import { dress } from "./coat";
import { flowers } from "./flowers";

/** Wide sleeves, a broad jade cuff at their ends. */
const { front, left, side, far } = ARM_POSES.cindrake;
const LONG = 0.62;
const sleeves = pairOfSleeves(
  {
    fabric: CRIMSON,
    ink: INK,
    ease: [2.6, 4.6, 6],
    cuff: { fabric: JADE, share: 0.26, line: GOLD.base },
    crush: 0.5,
  },
  {
    front: endingAt(front, LONG),
    left: endingAt(left, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/**
 * Cindrake "Hwarang": a flower youth of old Silla in a crimson coat over jade,
 * a belt of gold leaves, flowers by one horn and a wooden sword at the hip.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [167.6, 174.4], from: 156, rides: 3 },
  bareWrists: true,
  ownRight: true,
  dress: (view) => ({
    ...flowers(view),
    ...sleeves(view),
    ...trousersOf(view.dir, WHITE),
    body: dress(view),
  }),
};
