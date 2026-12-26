import { bars, line, type SpinePoint } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { fabric } from "../../fabric";
import { endingAt, pairOfSleeves, RAISED } from "../../pair-of-sleeves";
import { BRONZE, IRON } from "../../props/iron";
import type { SleeveCut } from "../../sleeve";
import { INK, PLATE } from "./armor";

/** Three iron bands lapped down the upper arm, the lowest edged in bronze. */
const bands = (spots: readonly SpinePoint[]) => {
  const laps = bars([spots[4], spots[6]], 0.5);
  return (
    line(laps, IRON.deep, 3) +
    `<path d="${laps}" transform="translate(-.6 1.7)" fill="none" stroke="${IRON.lit}" stroke-width="1" opacity=".8"/>`
  );
};
const SLEEVE: SleeveCut = {
  fabric: PLATE,
  ink: INK,
  ease: [2.6, 3, 4],
  crush: 0,
  worn: bands,
  bow: 2.4,
  cuff: {
    fabric: fabric("silk", BRONZE.base, {
      light: BRONZE.lit,
      deep: BRONZE.deep,
    }),
    share: 0.2,
    line: BRONZE.lit,
  },
};
/** They end above the bracers, which are the champion's own. */
const SHORT = 0.42,
  SHORT_RAISED = 0.44;
const { front, left, side, far } = ARM_POSES.cindrake;
export const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(front, SHORT),
  left: endingAt(left, SHORT),
  near: endingAt(side, SHORT),
  far: endingAt(far, SHORT),
  raised: {
    front: endingAt(RAISED.front, SHORT_RAISED),
    near: endingAt(RAISED.near, SHORT_RAISED),
  },
});
