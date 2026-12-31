import { foldedSleeves } from "../../folded-sleeves";
import { CREAM, GOWN_SPAN, INK, SHADE } from "./cloth";

/** Long and narrow, as the gown's are, the end turned up once. */
export const sleeves = foldedSleeves({
  cut: {
    fabric: CREAM,
    ink: INK,
    ease: [2.4, 2, 2.6],
    cuff: { fabric: CREAM, share: 0.13, line: CREAM.light },
  },
  wrist: 0.7,
  span: GOWN_SPAN,
  shade: SHADE,
});
