import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { shoulderCloth } from "../../bodice";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import type { Kit, Piece, TailorView } from "../../types";
import { WRAITH_SLEEVE, wraithRobe } from "../../wraith";
import { sideOf, type Side } from "../middle-jacket";
import { sideClosing } from "../side-closing";
import { sash } from "../sash";
import { AMBER, BRASS, CREAM, INDIGO, SHADE } from "./cloth";

/** A plain indigo gown that closes at the side, over its own robe's shape. */
const ROUND: Record<Side, Drape> = {
  front: drape([
    [108, 82, 118, 4],
    [122, 73, 127, 5],
    [146, 65, 136, 6],
    [168, 57, 143, 6],
  ]),
  side: drape([
    [108, 85, 117, 4],
    [122, 79, 122, 5],
    [146, 75, 134, 6],
    [168, 72, 143, 6],
  ]),
};
export const gown =
  ({ dir, facing }: TailorView): Piece =>
  (k) => {
    const on = ROUND[sideOf(dir)];
    return (
      wraithRobe(
        k,
        dir,
        INDIGO,
        sideClosing(on, facing, {
          cloth: INDIGO,
          binding: CREAM.base,
          cord: BRASS.lit,
          foot: 176,
        }),
      ) +
      sash(k, on, dir as RedesignView, {
        cloth: AMBER,
        from: 137,
        to: 143,
        tip: CREAM.light,
      })
    );
  };
/** Its wide sleeve, the cream lining folded back over the end. */
export const sleeve: Piece = (k: Kit) =>
  k.form(
    `${WRAITH_SLEEVE.edge}Z`,
    clothFill(k, "sleeve", INDIGO, [116, 120, 150, 156]),
    fold(
      k,
      "sf",
      [
        [122, 122],
        [136, 134],
        [138, 156],
      ],
      9,
      INDIGO,
    ) +
      shoulderCloth(k, INDIGO) +
      headShade(k, INDIGO, SHADE) +
      k.form(
        WRAITH_SLEEVE.cuff,
        clothFill(k, "cuff", CREAM, [126, 150, 152, 154]),
        line("M127 154.4Q141 158.6 152.6 151.6", CREAM.deep, 1, 0.8),
        { kind: "seam" },
      ),
    { outline: WRAITH_SLEEVE.edge },
  );
