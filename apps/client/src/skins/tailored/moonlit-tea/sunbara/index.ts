import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { TailoredCostume } from "../../types";
import { bagSleeves } from "../../bag-sleeves";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { CUT, ROUND } from "../../wa-no-kokoro/sunbara/yukata";
import { tied } from "../bow";
import { BLEACHED, INDIGO, SHADE } from "../cloth";
import type { Fit } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { puffs } from "../knots";
import { yukata } from "../yukata";
import { blossom, INK, PRINT } from "./blossom";

const dye = INDIGO.mid;
/** The one robe pattern a loaf of a body has. */
const LOAF: Fit = {
  cut: CUT,
  on: ROUND,
  waist: 150,
  foot: 164,
  obi: [139, 150],
};
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return line(d, dye.deep, 7, 0.55) + line(d, BLEACHED, 3.6);
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: dye,
    ink: INK,
    ease: [2.6, 5, 9],
    bow: 4,
    cuff: { fabric: dye, share: 0.14, line: BLEACHED },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
const robe = yukata({
    dye,
    ink: INK,
    fit: LOAF,
    printed: hemPrint(PRINT, { size: 1.1 }),
  }),
  bow = tied(puffs, { up: [100, 145], left: [151, 142], size: 0.84 }),
  // On top, where its own small sun sits.
  pin = hairpin(blossom, 0.96, {
    down: [105, 51, 4],
    left: [102, 51, 0],
    up: [95, 51, -4],
  });
/** Sunbara "Osmanthus Tea": a robe as wide as it is, a sprig of orange osmanthus. */
export const SUNBARA: TailoredCostume = {
  ownRight: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        // The tufts of fur at its hips stay under the robe.
        keep: CUT[dir === "left" ? "side" : "front"],
        ...(dir === "left" && { under: bow(dir) }),
        over: (k) => robe(view)(k) + (dir === "up" ? bow(dir)(k) : ""),
      },
      flame: { keep: "", over: pin(dir) },
    };
  },
};
