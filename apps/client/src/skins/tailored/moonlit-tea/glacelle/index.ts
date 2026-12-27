import { group, line, mirrored } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import type { Piece, TailoredCostume, TailoredLayers } from "../../types";
import { tied } from "../bow";
import { BLEACHED, INDIGO, SHADE } from "../cloth";
import { SHORT } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { butterfly } from "../knots";
import { yukata } from "../yukata";
import { blossom, INK, PRINT } from "./blossom";

const dye = INDIGO.pale;
/** A short square sleeve over the root of each fin, open where the fin comes out. */
const SHAPE =
    "M118.6 116.4Q130 109.6 143 108.4Q148.6 119 150.6 133.6Q151.6 141 150.4 145.6Q148 150.6 139.6 150.6Q130.6 150.6 126 146.4Q123.6 142 121 137Z",
  MOUTH = "M143 108.4Q148.6 119 150.6 133.6Q151.6 141 150.4 145.6",
  PAST_MOUTH = "M141 60L260 60L260 210L141 210Z",
  PAST_MOUTH_LEFT = "M59 60L-60 60L-60 210L59 210Z";
const sleeve: Piece = (k) =>
  k.form(
    SHAPE,
    clothFill(k, "sleeve", dye, [118, 116, 152, 146]),
    fold(
      k,
      "sf",
      [
        [128, 116],
        [134, 130],
        [133, 150],
      ],
      6,
      dye,
      { depth: 0.6 },
    ) +
      line(MOUTH, dye.deep, 6.4, 0.5) +
      line(MOUTH, BLEACHED, 4) +
      headShade(k, dye, SHADE),
  );
/** How each fin is set in profile (champion-redesign/plush/glacelle.ts). */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};
const sleeves = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: { over: (k) => group(sleeve(k), FIN.near) },
        armL: { over: (k) => group(sleeve(k), FIN.far) },
      }
    : {
        armR: { keep: PAST_MOUTH, over: sleeve },
        armL: { keep: PAST_MOUTH_LEFT, over: (k) => mirrored(sleeve(k)) },
      };
const robe = yukata({ dye, ink: INK, fit: SHORT, printed: hemPrint(PRINT) }),
  bow = tied(butterfly, { up: [100, 135], left: [128, 136], size: 0.86 }),
  pin = hairpin(blossom, 0.86);
/** Glacelle "Blue Peony Tea": a short pale robe over its tail, one blue peony. */
export const GLACELLE: TailoredCostume = {
  ownRight: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(dir),
      body: {
        ...(dir === "left" && { under: bow(dir) }),
        over: robe(view),
      },
      // On its back, over the sleeves.
      ...(dir === "up" && { scarf: { over: bow(dir) } }),
      flame: { over: pin(dir) },
    };
  },
};
