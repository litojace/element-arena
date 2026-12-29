import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { TailoredCostume } from "../../types";
import { INDIGO, INK, RED, WHITE } from "./cloth";
import { drum, sticks } from "./drum";
import { happi } from "./happi";
import { headband } from "./headband";

/** Wide sleeves that end below the elbow, edged in the front band's red. */
const { front, left, side, far } = ARM_POSES.cindrake;
const sleeves = pairOfSleeves(
  {
    fabric: INDIGO,
    ink: INK,
    ease: [2.6, 4.2, 6.4],
    cuff: { fabric: RED, share: 0.16, line: "#ffe6d8" },
  },
  {
    front: endingAt(front, 0.47),
    left: endingAt(left, 0.47),
    near: endingAt(side, 0.56),
    far: endingAt(far, 0.56),
  },
);
/**
 * Cindrake "Wadaiko": a festival drummer in an indigo happi with a wave hem, a
 * twisted headband round its fire, a shime-daiko on a strap and a bachi in
 * each paw.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [163.4, 169.2], rides: 5 },
  bareWrists: true,
  dress: (view) => ({
    ...headband(view),
    ...holding(sleeves(view), sticks(view)),
    ...trousersOf(view.dir, WHITE),
    body: { over: (k) => happi(k, view.dir) + drum(k, view.dir) },
  }),
};
