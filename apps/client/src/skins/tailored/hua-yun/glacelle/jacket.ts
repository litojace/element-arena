import {
  group,
  line,
  mirrored,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import { crossedJacket } from "../crossed-jacket";
import { fleece } from "../fleece";
import { WAIST } from "../middle-jacket";
import { sash } from "../sash";
import { FUR, INK, SILK, SILVER, SNOW } from "./cloth";
import { iceSkirt } from "./ice-skirt";

/** A short silk jacket crossed left over right, a fur collar at the neck. */
const COLLAR: Record<"front" | "side", readonly Pt[]> = {
  front: [
    [73, 113],
    [86, 120],
    [100, 122],
    [114, 120],
    [127, 113],
  ],
  side: [
    [77, 113],
    [88, 120],
    [99, 121.6],
    [111, 119.6],
    [122, 113],
  ],
};
const flake = line("M0 -4V4M-3.5 -2L3.5 2M-3.5 2L3.5 -2", "#ffffff", 1.2);
const crossed = crossedJacket({
  cloth: SILK,
  collar: SNOW,
  neck: SNOW.base,
  ink: INK,
  cut: WAIST,
  foot: 147,
  worn: (_, on, dir) =>
    (dir === "left" ? [0.36, 0.7] : [-0.72, 0.68, 0.34])
      .map((u, i) => sewn(flake, on.spot(u, i % 2 ? 142 : 131)))
      .join(""),
  over: (k, on, dir) =>
    sash(k, on, dir, { cloth: SILVER, from: 141, to: 147, tip: "#ffffff" }) +
    fleece(COLLAR[dir === "left" ? "side" : "front"], FUR),
});
export const clothes =
  (view: TailorView): Piece =>
  (k) =>
    iceSkirt(k, view.dir) + crossed(k, view);

// ------------------------------------------------------------------- Sleeves
/** Short and wide over the root of each fin, a fur cuff round its mouth. */
const SLEEVE =
    "M118.6 116.4Q130 109.6 143 108.4Q148.6 119 150.6 133.6Q137 141 121 138Z",
  CUFF: readonly Pt[] = [
    [142.6, 107.6],
    [148, 119],
    [150, 134],
  ],
  PAST_CUFF = "M141 60L260 60L260 210L112 210L112 136L141 136Z";
/** The same fur, brushed smooth: a row of tufts would read as beads here. */
const CUFF_RUN = smooth(CUFF, false),
  cuff =
    line(CUFF_RUN, INK, 12.4) +
    line(CUFF_RUN, SNOW.deep, 8.4) +
    line(CUFF_RUN, SNOW.light, 6) +
    line(
      "M144 112l3.4 .4M146.6 118l3.4 .2M148.4 124l3.2 -.2M149.4 130l3 -.6",
      SNOW.deep,
      1.2,
      0.8,
    );
const sleeve: Piece = (k) =>
  k.form(
    SLEEVE,
    clothFill(k, "sleeve", SILK, [118, 116, 150, 134]),
    fold(
      k,
      "sf",
      [
        [124, 114],
        [134, 122],
        [148, 128],
      ],
      6,
      SILK,
      { depth: 0.6 },
    ) + headShade(k, SILK, [111, 130]),
  ) + cuff;
/** How each fin is set in profile (champion-redesign/plush/glacelle.ts). */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};
const set =
  (transform: string): Piece =>
  (k: Kit) =>
    group(sleeve(k), transform);
export const sleeves = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? { armR: { over: set(FIN.near) }, armL: { over: set(FIN.far) } }
    : {
        armR: { keep: PAST_CUFF, over: sleeve },
        armL: {
          keep: "M59 60L-60 60L-60 210L88 210L88 136L59 136Z",
          over: (k) => mirrored(sleeve(k)),
        },
      };
