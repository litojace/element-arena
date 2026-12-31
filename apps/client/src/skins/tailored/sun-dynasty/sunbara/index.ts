import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { bagSleeves } from "../../bag-sleeves";
import { holding } from "../../holding";
import type { Piece, TailoredCostume, TailorView } from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { CARNELIAN, GILT, GOLD, LAPIS, LINEN, TURQUOISE } from "../metal";
import { handMirror } from "../props/hand-mirror";
import { collared } from "../worn-collar";
import { INK, SHADE } from "./cloth";
import { headcloth } from "./headcloth";
import { CUT, robe } from "./robe";

/** Wide pleated sleeves, a gold border round their open ends. */
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, GOLD.deep, 12, 0.6) +
    line(d, GOLD.base, 9.4) +
    line(d, LAPIS, 2) +
    line(d, GOLD.lit, 0.8)
  );
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: LINEN,
    ink: INK,
    ease: [2.6, 5, 9],
    bow: 4,
    cuff: { fabric: GILT, share: 0.14, line: LAPIS },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
/** Its polished mirror, hugged in both paws: from the front between them. */
const mirror =
  (at: Pt, turn: number, across: number): Piece =>
  (k) =>
    heldUp(slungProp("hand-mirror", handMirror(k, { at, turn, across })));
const hugged = ({ dir, arms }: TailorView) =>
  dir === "down" && arms === "rest"
    ? { armL: { under: mirror([100, 156], 0, 1) } }
    : {};
const COLLAR = {
  rows: [LAPIS, CARNELIAN, TURQUOISE],
  drops: GOLD.base,
  ink: INK,
};
/**
 * Sunbara "Sun Sovereign": the calm ruler of a golden court in pleated linen
 * and a striped headcloth, the sun on its brow and a mirror polished as bright
 * in its paws.
 */
export const SUNBARA: TailoredCostume = {
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      garment: Piece = (k) =>
        robe(dir)(k) + (dir === "left" ? mirror([72, 157], -5, 0.9)(k) : ""),
      // From behind the headcloth covers all of the collar.
      { body, ...collar } =
        dir === "up"
          ? { body: { over: garment } }
          : collared(dir, garment, COLLAR);
    return {
      ...headcloth(view),
      ...holding(sleeves(view), hugged(view)),
      ...collar,
      // The tufts of fur at its hips stay under the robe.
      body: { ...body, keep: CUT[dir === "left" ? "side" : "front"] },
    };
  },
};
