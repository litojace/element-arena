import { line } from "../../../../champion-redesign/kit";
import { shoulderCloth } from "../../bodice";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import type {
  Piece,
  TailoredCostume,
  TailoredLayers,
  TailorView,
} from "../../types";
import { WRAITH_SLEEVE, wraithSleeves } from "../../wraith";
import { tied } from "../bow";
import { BLEACHED, INDIGO, SHADE } from "../cloth";
import { FLARED } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { longEnds } from "../knots";
import { yukata } from "../yukata";
import { blossom, INK, PRINT } from "./blossom";

const dye = INDIGO.darkest;
/** Its own wide sleeve, in the robe's cloth; the open end shows the inside. */
const MOUTH = "M126.4 156.4Q142 161 153.4 154";
const sleeve: Piece = (k) =>
  k.form(
    `${WRAITH_SLEEVE.edge}Z`,
    clothFill(k, "sleeve", dye, [116, 120, 150, 156]),
    fold(
      k,
      "sf",
      [
        [122, 122],
        [136, 134],
        [138, 156],
      ],
      9,
      dye,
    ) +
      shoulderCloth(k, dye) +
      line("M112 117L113 135", dye.deep, 1.8) +
      headShade(k, dye, SHADE) +
      line(MOUTH, dye.deep, 8, 0.7) +
      line(MOUTH, BLEACHED, 4.6),
    { outline: WRAITH_SLEEVE.edge },
  );
/** Of its own arms only the hands stay. */
const HANDS = {
  near: "M40 146H122V200H40Z",
  right: "M100 146H180V200H100Z",
  left: "M100 146H20V200H100Z",
};
const sleeves = (view: TailorView): TailoredLayers => {
  const { armL, armR } = wraithSleeves(view, sleeve);
  return {
    ...(armL && { armL: { ...armL, keep: HANDS.left } }),
    armR: { ...armR, keep: view.dir === "left" ? HANDS.near : HANDS.right },
  };
};
const robe = yukata({ dye, ink: INK, fit: FLARED, printed: hemPrint(PRINT) }),
  bow = tied(longEnds, { up: [100, 137], left: [128, 137], size: 0.76 }),
  pin = hairpin(blossom, 0.92, {
    down: [131, 58, 6],
    left: [120, 58, 6],
    up: [69, 58, -6],
  });
/** Duskveil "Black Sesame Tea": near-black indigo over its own tatters, sesame bells on the hood. */
export const DUSKVEIL: TailoredCostume = {
  ownRight: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        ...(dir === "left" && { under: bow(dir) }),
        over: (k) => robe(view)(k) + (dir === "up" ? bow(dir)(k) : ""),
      },
      head: { over: pin(dir) },
    };
  },
};
