import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { BLOUSE, garment, sideOf } from "../../alma-mexicana/garment";
import { hungFromPaw } from "../../alma-mexicana/held";
import { skirt } from "../../alma-mexicana/skirt";
import { softBow } from "../../bow";
import { sewn } from "../../drape";
import { fabric } from "../../fabric";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { FURS } from "../props/furs";
import { sleevesHolding, stripe } from "../props/suit";
import { CREAM, GOLD, INK } from "./cloth";
import { handLantern } from "./hand-lantern";
import { wingTiara } from "./wing-tiara";

const TIGHTS = fabric("cotton", "#8a6a4a", {
  light: "#d8b78e",
  deep: "#4a3220",
});
const sleeves = sleevesHolding("lumoth", {
  fabric: CREAM,
  ink: INK,
  ease: [3, 3, 3.2],
  cuff: { fabric: GOLD, share: 0.16, line: GOLD.light },
});
const held = hungFromPaw("hand-lantern", { fur: FURS.lumoth }, handLantern, {
  down: { at: [56.5, 141], wrist: [66, 130] },
  left: { at: [59, 141], wrist: [71, 131] },
  up: { at: [143.5, 141], wrist: [134, 130] },
});
const button =
  dot(0, 0, 2.9, 2.9, INK) +
  dot(0, 0, 2, 2, GOLD.base) +
  dot(-0.6, -0.7, 0.7, 0.7, "#ffffff");
const SKIRT = { waist: 141, hem: 160, flare: 9 };
const coatDress = (k: Kit, dir: RedesignView) => {
  const on = BLOUSE.on[sideOf(dir)],
    c = frontOf(dir);
  return (
    skirt(k, dir, {
      cloth: CREAM,
      ...SKIRT,
      sewnOn: (_, round) => stripe(round.level(156.4), GOLD, 3),
    }) +
    garment(k, dir, {
      cut: BLOUSE,
      cloth: CREAM,
      ink: INK,
      backSeam: true,
      sewnOn: () =>
        dir === "up"
          ? ""
          : seam(on.down(c + 0.3, 116, 144), CREAM, 1.3) +
            [122, 129.6]
              .map(
                (v) =>
                  sewn(button, on.spot(c - 0.22, v)) +
                  sewn(button, on.spot(c + 0.18, v)),
              )
              .join(""),
    }) +
    // The sash, tied behind.
    path(on.band(136.6, 143.4), GOLD.base, ` stroke="${INK}"`) +
    line(on.level(138.4), GOLD.light, 1.3, 0.9) +
    (dir === "up"
      ? softBow(k, {
          cloth: GOLD,
          edge: GOLD.light,
          at: [100, 145],
          size: 1.05,
        })
      : "") +
    standCollar(k, dir, { cloth: CREAM, lining: GOLD.deep, edge: GOLD.base })
  );
};

/**
 * Lumoth "Lumina": the one who lights the way home, in a cream coat-dress and
 * a gold sash, a little pair of wings for a tiara and a lantern in its paw.
 */
export const LUMOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, TIGHTS),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => coatDress(k, dir) },
      flame: { keep: "", over: (k) => wingTiara(k, dir) },
    };
  },
};
