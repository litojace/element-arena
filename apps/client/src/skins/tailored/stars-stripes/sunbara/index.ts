import {
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { bagSleeves } from "../../bag-sleeves";
import { holding } from "../../holding";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { GOLD, INK, NAVY, SHADE, WHITE } from "./cloth";
import { topHat } from "./hat";
import { jacket, pie } from "./jacket";

/** Turned back in white, edged with gold. */
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return line(d, GOLD, 9) + line(d, WHITE.base, 6.4) + line(d, WHITE.deep, 1);
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: NAVY,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: WHITE, share: 0.16, line: GOLD },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
const served = (x: number, y: number, size: number) => (k: Kit) =>
  slungProp("pie", group(pie(k), `translate(${x} ${y}) scale(${size})`));
const offered = ({ dir, arms }: TailorView): TailoredLayers =>
  dir === "down" && arms === "rest"
    ? { armL: { under: served(100, 142, 1.06) } }
    : {};

/**
 * Sunbara "Fourth of July": the host of the summer's cookout in a starred
 * jacket and a striped top hat, a cherry pie in its paws for everyone.
 */
export const SUNBARA: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(sleeves(view), offered(view)),
      body: {
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) =>
          jacket(k, dir) + (dir === "left" ? served(72, 142, 0.98)(k) : ""),
      },
      flame: { keep: "", over: (k) => topHat(k, dir) },
    };
  },
};
