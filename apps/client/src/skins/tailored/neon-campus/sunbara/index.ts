import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { bagSleeves } from "../../bag-sleeves";
import { holding } from "../../holding";
import type { TailoredCostume, TailoredLayers, TailorView } from "../../types";
import { SHORT_BAGS } from "../../wa-no-kokoro/sunbara/sleeves";
import { beret } from "./beret";
import { INK, SHADE, SMOCK } from "./cloth";
import { heldPalette } from "./palette";
import { smock } from "./smock";

/** Gathered into a soft band at the paw. */
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return line(d, SMOCK.deep, 8, 0.6) + line(d, SMOCK.base, 5.4);
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: {
    fabric: SMOCK,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: SMOCK, share: 0.16, line: SMOCK.deep },
    crush: 0.5,
  },
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
/** Between its paws from the front; in profile it rests against the smock. */
const offered = ({ dir, arms }: TailorView): TailoredLayers =>
  dir === "down" && arms === "rest"
    ? { armL: { under: heldPalette(100, 144, 1) } }
    : {};

/**
 * Sunbara "Art Club Painter": a full smock with the week's colors wiped on it,
 * a red beret and a palette ready between its paws.
 */
export const SUNBARA: TailoredCostume = {
  heldOff: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(sleeves(view), offered(view)),
      body: {
        // The tufts of fur at its hips stay under the smock.
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) =>
          smock(k, dir) + (dir === "left" ? heldPalette(72, 144, 0.92)(k) : ""),
      },
      flame: { keep: "", over: (k) => beret(k, dir) },
    };
  },
};
