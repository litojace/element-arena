import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { bagSleeves } from "../../bag-sleeves";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { GOLD, INK, RED, SHADE, WHITE } from "./cloth";

/** The gown's sleeves, a white cuff turned out at their ends. */
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, GOLD.deep, 12, 0.5) +
    line(d, WHITE.base, 9.4) +
    line(d, RED.base, 1.8)
  );
};
export const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: GOLD,
    ink: INK,
    ease: [2.6, 5, 9],
    bow: 4,
    cuff: { fabric: WHITE, share: 0.16, line: RED.base },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
