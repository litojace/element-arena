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
import { yumi } from "../../props/yumi";
import type { Kit, TailoredLayers } from "../../types";
import { CORD, DEER, FEATHERS, INK, SHADE, WHITE } from "./cloth";

/**
 * Its wings in the jacket's half sleeves: the left one, which holds the bow,
 * reaches out to it; the right one wears the archer's glove.
 */
type View = "front" | "side" | "back";
/** A sleeve on the viewer's right wing, over its root, and its open end. */
const SLEEVE: Record<View, { shape: string; end: string; run: readonly Pt[] }> =
  {
    front: {
      shape:
        "M113 120Q122 114.6 135 118.6Q144 126 148 140Q138 149 116.4 147Q110 132 113 120Z",
      end: "M148 140Q138 149 116.4 147",
      run: [
        [126, 119],
        [134, 130],
        [134, 146],
      ],
    },
    side: {
      shape:
        "M95 121Q104 114 115 119Q122 128 127.6 141Q114 151 92 147Q88.4 132 95 121Z",
      end: "M127.6 141Q114 151 92 147",
      run: [
        [104, 119],
        [113, 131],
        [112, 147],
      ],
    },
    back: {
      shape:
        "M100 114Q118 108 134 115Q142 124 145.6 141Q130 150 104 147Q96 130 100 114Z",
      end: "M145.6 141Q130 150 104 147",
      run: [
        [118, 114],
        [128, 128],
        [127, 146],
      ],
    },
  };
const sleeve = (k: Kit, name: string, view: View) => {
  const { shape, end, run } = SLEEVE[view];
  return k.form(
    shape,
    clothFill(k, name, WHITE, [100, 118, 142, 142]),
    fold(k, `${name}f`, run, 6, WHITE, { depth: 0.55 }) +
      headShade(k, WHITE, SHADE) +
      line(end, WHITE.deep, 5, 0.3) +
      line(end, WHITE.deep, 0.9, 0.9),
  );
};
/** The glove (yugake): its cord is wound round over the wrist. */
const GLOVE: Record<"front" | "back", { shape: string; wrist: string }> = {
  front: {
    shape:
      "M117 150.6Q132 156 147.4 149Q149 160 141.6 169Q134.6 168.4 132 161.4Q128 166.4 122.6 161Q122.6 155.4 117 150.6Z",
    wrist: "M118 152.6Q132 158 147.6 151",
  },
  back: {
    shape:
      "M107 151Q126 156 144 149Q145.6 162 135.6 173Q127 171.4 125 163.4Q119 168.4 114.4 161Q108 161 107 151Z",
    wrist: "M107.6 153Q126 158 144.4 151",
  },
};
const glove = (k: Kit, view: "front" | "back") => {
  const { shape, wrist } = GLOVE[view];
  return (
    k.form(
      shape,
      clothFill(k, "glove", DEER, [112, 152, 146, 164]),
      line(
        "M132 152Q133 157 132 161M139 151Q141 158 140 166",
        DEER.deep,
        1.1,
        0.7,
      ),
    ) +
    line(wrist, INK, 5.4) +
    line(wrist, CORD, 3) +
    line(wrist, "#d2a8f2", 0.9, 0.8)
  );
};
/** How the bow wing reaches out, and where the bow stands. */
const REACH: Record<View, { turn: string; foot: Pt; tip: Pt; way: 1 | -1 }> = {
  front: {
    turn: "translate(5 1) rotate(-46 118 124)",
    foot: [157, 175],
    tip: [186, 26],
    way: -1,
  },
  side: {
    turn: "translate(6 1) rotate(-42 104 124)",
    foot: [146, 175],
    tip: [182, 28],
    way: -1,
  },
  back: {
    turn: "translate(12 1) rotate(-40 106 120)",
    foot: [160, 175],
    tip: [188, 26],
    way: -1,
  },
};
const bowWing = (k: Kit, view: View) => {
  const { turn, foot, tip, way } = REACH[view],
    { art } = yumi(foot, tip, way);
  const reached = group(
    wing(k, FEATHERS, view, "bowwing") + sleeve(k, "bowsleeve", view),
    turn,
  );
  // The wing closes over the grip from the front, and lies before it behind.
  return heldUp(slungProp("yumi", art) + reached);
};
const APART = {
  front: "translate(8 0) rotate(-12 118 124)",
  back: "translate(9 0)",
};
const gloveWing = (k: Kit, view: "front" | "back") =>
  mirrored(
    group(
      wing(k, FEATHERS, view, "glovewing") +
        glove(k, view) +
        sleeve(k, "glovesleeve", view),
      APART[view],
    ),
  );
export const wings = (dir: RedesignView): TailoredLayers => {
  if (dir === "left")
    return { armR: { keep: "", over: (k) => bowWing(k, "side") } };
  if (dir === "down")
    return {
      armL: { keep: "", over: (k) => gloveWing(k, "front") },
      armR: { keep: "", over: (k) => bowWing(k, "front") },
    };
  // From behind both are one picture, the bow on the other side.
  return {
    wings: {
      keep: "",
      over: (k) =>
        onTheWing(
          mirrored(gloveWing(k, "back")) + mirrored(bowWing(k, "back")),
        ),
    },
  };
};
