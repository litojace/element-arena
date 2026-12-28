import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { bagSleeves } from "../../bag-sleeves";
import { holding } from "../../holding";
import type {
  Kit,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { concha, placed } from "../props/pan-dulce";
import { basket, rodete } from "./basket";
import { INK, SHADE, TEAL, WHITE } from "./cloth";
import { CUT, jacket } from "./jacket";

const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, WHITE.deep, 7.4, 0.5) + line(d, TEAL, 5) + line(d, WHITE.light, 2.6)
  );
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: WHITE,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: WHITE, share: 0.14, line: TEAL },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
/** One concha for whoever comes first, between its paws. */
const bun = (x: number, y: number, size: number) => (k: Kit) =>
  slungProp("concha", placed(concha(k, "pink"), x, y, size));
const offered = ({ dir, arms }: TailorView): TailoredLayers =>
  dir === "down" && arms === "rest"
    ? { armL: { under: bun(100, 142, 1.12) } }
    : {};

/**
 * Sunbara "Panadero": the baker who carries the morning's sweet bread through
 * the streets, a great basket balanced on a rolled cloth on the head.
 */
export const SUNBARA: TailoredCostume = {
  dress: (view) => ({
    ...holding(sleeves(view), offered(view)),
    body: {
      // The tufts of fur at its hips stay under the jacket.
      keep: CUT[view.dir === "left" ? "side" : "front"],
      over: (k) =>
        jacket(k, view.dir) +
        (view.dir === "left" ? bun(72, 143, 1.04)(k) : ""),
    },
    head: { over: (k) => rodete(k, view.dir) },
    flame: { over: (k) => basket(k, view.dir) },
  }),
};
