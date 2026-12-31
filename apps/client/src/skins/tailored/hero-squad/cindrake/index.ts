import { flat, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { stickInPaw } from "../../alma-mexicana/held";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { FURS } from "../props/furs";
import { LEANING } from "../props/sticks";
import { panel, sleevesHolding, stripe } from "../props/suit";
import { greatsword } from "./greatsword";

const INK = FURS.cindrake.ink;
const COAT = fabric("cotton", "#4a4350", { light: "#a49bb0", deep: "#221b28" }),
  AMBER = fabric("silk", "#ffa526", { light: "#ffeaa6", deep: "#a8480f" }),
  STEEL = "#dfe3ee";
const sleeves = sleevesHolding("cindrake", {
  fabric: COAT,
  ink: INK,
  ease: [3, 3.6, 4],
  cuff: { fabric: AMBER, share: 0.2, line: AMBER.light },
});
const sword = stickInPaw(
  "molten-greatsword",
  { fur: FURS.cindrake },
  greatsword,
  LEANING,
);
/** A steel hook and its eye, across the edge of the flap. */
const clasp =
  path(
    "M-6.4 -2.2H6.4V2.2H-6.4Z",
    STEEL,
    ` stroke="${INK}" stroke-width="1.6"`,
  ) +
  line("M-4 -0.8H4", "#ffffff", 1.1) +
  flat("M-6.4 0.6H6.4V2.2H-6.4Z", "#8d92a8", 0.7);
/** The storm flap, laid over the opening. */
const flap = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir),
    cut = panel(on, [c - 0.2, c + 0.2], [104, 166]);
  return (
    line(cut, COAT.deep, 2.4) +
    flat(cut, COAT.base) +
    line(panel(on, [c - 0.2, c - 0.19], [112, 160]), COAT.light, 1, 0.6)
  );
};
const coat = (k: Kit, dir: RedesignView) =>
  seat(k, dir, COAT) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: COAT,
    ink: INK,
    sewnOn: (_, on) =>
      (dir === "up" ? seam(on.down(0, 114, 160), COAT, 1.4) : flap(on, dir)) +
      stripe(on.level(128), AMBER, 4.6) +
      stripe(on.level(150.6), AMBER, 6) +
      (dir === "up"
        ? ""
        : [136.6, 143.4]
            .map((v) => sewn(clasp, on.spot(frontOf(dir), v)))
            .join("")),
  }) +
  standCollar(k, dir, { cloth: COAT, lining: AMBER.deep, edge: AMBER.base });

/**
 * Cindrake "Blaze Breaker": first through the fire door, in a charcoal fire
 * coat banded in amber, a greatsword in its fist with molten metal still
 * running down the blade.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [156.8, 162], longer: 4, rides: 3 },
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, COAT),
      ...holding(sleeves(view), sword(view)),
      body: { over: (k) => coat(k, dir) },
    };
  },
};
