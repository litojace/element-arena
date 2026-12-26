import {
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { wing } from "../../../../champion-redesign/plush/halcyra";
import { onTheWing } from "../../../carry-strap";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import type { Kit, TailoredLayers } from "../../types";
import { kiteReel } from "../props/kite-reel";
import { CREAM, FEATHERS, INK, LEAF, SHADE, WILLOW } from "./cloth";

/** Its wings in short sleeves; the left one reaches out to the kite's reel. */
type View = "front" | "side" | "back";
/** A sleeve on the viewer's right wing, over its root, and its open end. */
const SLEEVE: Record<View, { shape: string; end: string; run: readonly Pt[] }> =
  {
    front: {
      shape:
        "M113 120Q122 114.6 134 118.4Q141 124 144.6 135Q134 143.6 116 141Q110.4 131 113 120Z",
      end: "M144.6 135Q134 143.6 116 141",
      run: [
        [126, 119],
        [132, 128],
        [131, 141],
      ],
    },
    side: {
      shape:
        "M95 121Q104 114 114 118.6Q120.6 126 124.6 136Q112 145.4 92 141Q88.6 131 95 121Z",
      end: "M124.6 136Q112 145.4 92 141",
      run: [
        [104, 119],
        [111, 129],
        [109, 142],
      ],
    },
    back: {
      shape:
        "M100 114Q118 108 133 114.6Q140 122.6 143 135.6Q128 144.6 103.6 141.6Q96.6 128 100 114Z",
      end: "M143 135.6Q128 144.6 103.6 141.6",
      run: [
        [118, 114],
        [126, 126],
        [125, 141],
      ],
    },
  };
const sleeve = (k: Kit, name: string, view: View) => {
  const { shape, end, run } = SLEEVE[view];
  return k.form(
    shape,
    clothFill(k, name, WILLOW, [100, 118, 142, 138]),
    fold(k, `${name}f`, run, 6, WILLOW, { depth: 0.55 }) +
      headShade(k, WILLOW, SHADE) +
      line(end, LEAF, 9) +
      line(end, CREAM.base, 6.4),
  );
};
/** How that wing reaches out, and where the reel's handle stands. */
const REACH: Record<View, { turn: string; foot: Pt }> = {
  front: { turn: "translate(5 1) rotate(-46 118 124)", foot: [165, 152] },
  side: { turn: "translate(6 1) rotate(-42 104 124)", foot: [157, 152] },
  back: { turn: "translate(12 1) rotate(-40 106 120)", foot: [167, 152] },
};
const reelWing = (k: Kit, view: View) => {
  const { turn, foot } = REACH[view];
  // The wing closes over the handle from the front, and lies before it behind.
  return heldUp(
    slungProp("kite-reel", kiteReel(k, { foot, lean: 10, ink: INK })) +
      group(
        wing(k, FEATHERS, view, "reelwing") + sleeve(k, "reelsleeve", view),
        turn,
      ),
  );
};
const APART = {
  front: "translate(8 0) rotate(-12 118 124)",
  back: "translate(9 0)",
};
const freeWing = (k: Kit, view: "front" | "back") =>
  mirrored(
    group(
      wing(k, FEATHERS, view, "freewing") + sleeve(k, "freesleeve", view),
      APART[view],
    ),
  );
export const wings = (dir: RedesignView): TailoredLayers => {
  if (dir === "left")
    return { armR: { keep: "", over: (k) => reelWing(k, "side") } };
  if (dir === "down")
    return {
      armL: { keep: "", over: (k) => freeWing(k, "front") },
      armR: { keep: "", over: (k) => reelWing(k, "front") },
    };
  // From behind both are one picture, the reel on the other side.
  return {
    wings: {
      keep: "",
      over: (k) =>
        onTheWing(
          mirrored(freeWing(k, "back")) + mirrored(reelWing(k, "back")),
        ),
    },
  };
};
