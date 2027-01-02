import { line } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { heldUp } from "../../free-paw";
import { slungProp } from "../../modern-designs";
import { leanOf, stood, type HeldStick } from "../alma-mexicana/held";
import { closedOn, type HandOf } from "../closed-paw";
import { clothFill } from "../fabric";
import { headShade } from "../folds";
import type {
  Piece,
  TailoredLayer,
  TailoredLayers,
  TailorView,
} from "../types";
import {
  WRAITH_CUFF,
  farWraithSleeve,
  wraithSleeves,
  type WraithSleeve,
} from "../wraith";
import { button } from "./props/closures";
import { OWN_FURS } from "./props/own-furs";
import { cape, capeCut, coatCut, raincoat } from "./props/raincoat";
import { roundCollar } from "./props/round-collar";
import { rubber } from "./props/rubber";
import { umbrella } from "./props/umbrella";

const INK = "#1c1a2e";
const GRAY = rubber("#8a90a6", "#4a4e66"),
  CHARCOAL = rubber("#3a3f52", "#1c1f2c"),
  SLATE = rubber("#5a6078", "#2e3244"),
  SILVER = rubber("#c9cede", "#6a7088");
const COAT = coatCut({ hem: 154, flare: 37 }),
  CAPE = capeCut({ hem: 132, flare: 40 });

/** Its wide sleeve in the coat's cloth, with a thick cuff. */
const sleeve: WraithSleeve = (k, cut) =>
  k.form(
    cut.cloth,
    clothFill(k, "sleeve", GRAY, [114, 120, 150, 156]),
    line("M116 126Q124 136 128 150", GRAY.deep, 2, 0.6) +
      headShade(k, GRAY, [114, 132]),
    { outline: cut.allRound },
  ) +
  k.form(
    WRAITH_CUFF,
    CHARCOAL.base,
    line("M127 150Q140 154.6 151 147.6", CHARCOAL.light, 1.2, 0.8),
  );

/** Where the umbrella stands: the hand is low, out from under the sleeve. */
const STICKS: Record<RedesignView, HeldStick> = {
  down: { foot: [59, 174], top: [16, 46], at: [54.6, 161], wrist: [61, 152] },
  left: { foot: [50, 170], top: [172, 42], at: [60, 161], wrist: [67, 152] },
  up: { foot: [141, 174], top: [184, 46], at: [145.4, 161], wrist: [139, 152] },
};
const holdingUmbrella = (whose: HandOf, cloth?: Piece): TailoredLayer => {
  const { at, wrist, ...stick } = STICKS[whose.dir];
  const held = closedOn(
    whose,
    { fur: OWN_FURS.duskveil, at, wrist, lean: leanOf(stick) },
    (k) =>
      heldUp(
        slungProp(
          "umbrella",
          stood(stick, (long) =>
            umbrella(k, long, {
              panels: [CHARCOAL, SLATE],
              handle: SILVER,
              ink: INK,
              radius: 34,
            }),
          ),
        ),
      ),
  );
  return {
    keep: "",
    over: (k) =>
      (held.under?.(k) ?? "") + (cloth?.(k) ?? "") + (held.over?.(k) ?? ""),
  };
};
/** Of its other arm only the hand stays, on its own crook. */
const HAND = {
  near: "M40 146H122V200H40Z",
  right: "M100 146H180V200H100Z",
  left: "M100 146H20V200H100Z",
};
const arms = (view: TailorView): TailoredLayers => {
  const { armL, armR } = wraithSleeves(view, sleeve, INK);
  if (view.dir === "left") return { armR: { ...armR, keep: HAND.near } };
  return view.dir === "up"
    ? {
        armL: { ...armL, keep: HAND.left },
        armR: holdingUmbrella({ dir: "up", arm: "armR" }, armR?.over),
      }
    : {
        armR: { ...armR, keep: HAND.right },
        armL: holdingUmbrella({ dir: "down", arm: "armL" }, armL?.over),
      };
};
/** In profile the far sleeve shows past its front, under the robe. */
const farArm = holdingUmbrella(
  { dir: "left", arm: "armL" },
  farWraithSleeve(sleeve),
).over!;
const coat = (k: Kit, dir: RedesignView) =>
  raincoat(k, dir, {
    cut: COAT,
    cloth: GRAY,
    ink: INK,
    edge: CHARCOAL,
    closed: { drawn: button(CHARCOAL), at: [141] },
  });
const overShoulders = (k: Kit, dir: RedesignView) =>
  cape(k, dir, { cut: CAPE, cloth: GRAY, edge: CHARCOAL }) +
  roundCollar(k, dir, GRAY);

/**
 * Duskveil "Grey Skies": a gray cape coat over its robe, and a charcoal
 * umbrella in the hand that has no lantern.
 */
export const DUSKVEIL: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      body: {
        ...(dir === "left" && { under: farArm }),
        over: (k) => coat(k, dir) + overShoulders(k, dir),
      },
    };
  },
};
