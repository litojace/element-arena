import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { bagSleeves, type Bags } from "../../bag-sleeves";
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
/**
 * A painter's sleeves stop at the paw with a round end: past it no line runs up
 * into the smock, where the palette is.
 */
const BAGS: Bags = {
  ...SHORT_BAGS,
  front: {
    ...SHORT_BAGS.front,
    shape:
      "M124 110Q142 112 150 127Q155 139 154.6 152Q142 159.4 125.4 155.8Q123 148 117.4 141Q123 139.8 130 131Q129 118 124 110Z",
    outline:
      "M124 110Q142 112 150 127Q155 139 154.6 152Q142 159.4 125.4 155.8Q123 148 117.4 141",
    ends: [],
    mouth: [
      [117.4, 141],
      [122.2, 148],
      [125.4, 155.8],
    ],
  },
  near: { ...SHORT_BAGS.near, ends: SHORT_BAGS.near.ends.slice(0, 1) },
};
const sleeves = bagSleeves({
  bags: BAGS,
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
