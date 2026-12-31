import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { bagSleeves } from "../../bag-sleeves";
import type { TailoredCostume } from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { buoyCap } from "./buoy-cap";
import { INK, NAVY, OILSKIN, SHADE } from "./cloth";
import { oilskin } from "./oilskin";

/** Turned back in navy. */
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, NAVY.deep, 8.6) + line(d, NAVY.base, 6) + line(d, NAVY.light, 1)
  );
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: OILSKIN,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: NAVY, share: 0.16, line: NAVY.light },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});

/**
 * Sunbara "Buoy Captain": it floats, so the crew ties up to it: amber oilskin,
 * a life ring round its middle and a buoy's lamp on its captain's cap.
 */
export const SUNBARA: TailoredCostume = {
  heldOff: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        // The tufts of fur at its hips stay under the coat.
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) => oilskin(k, dir),
      },
      flame: { keep: "", over: (k) => buoyCap(k, dir) },
    };
  },
};
