import { line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { stickInPaw } from "../../alma-mexicana/held";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { holding } from "../../holding";
import { belt } from "../../stars-stripes/props/belt";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { FURS } from "../props/furs";
import { FAR_OUT } from "../props/sticks";
import { sleevesHolding } from "../props/suit";
import { boomerang } from "./boomerang";
import { BARK, INK } from "./cloth";
import { leafCrown } from "./leaf-crown";
import { LEAVES, leaf } from "./leaf";

const LINEN = fabric("cotton", "#efe2b8", {
  light: "#fffdf0",
  deep: "#a8955c",
});
const sleeves = sleevesHolding(
  "pangrove",
  {
    fabric: LINEN,
    ink: INK,
    ease: [2.8, 3.2, 3.4],
    cuff: { fabric: BARK, share: 0.24, line: BARK.light },
  },
  0.62,
);
/** Its free end turns away from the face, in every view. */
const held = (view: TailorView) =>
  stickInPaw(
    "leaf-boomerang",
    { fur: FURS.pangrove, claws: "#fbf6dc" },
    (k, long) => boomerang(k, long, view.armsDir === "up" ? 1 : -1),
    FAR_OUT,
  )(view);
/** Rows of leaves from the hem up, each row half a leaf on. */
const leaves = (on: Drape) =>
  [139, 129, 119, 109]
    .map((v, row) =>
      Array.from({ length: 8 }, (_, i) => {
        const u = -1.05 + (i + (row % 2 ? 0.5 : 0)) * 0.3;
        return Math.abs(u) > 1
          ? ""
          : sewn(
              leaf(19, 7.4, LEAVES[(i + row) % LEAVES.length]),
              on.spot(u, v),
            );
      }).join(""),
    )
    .join("");
const buckle =
  path(
    "M-6 -4.6H6V4.6H-6Z",
    BARK.light,
    ` stroke="${INK}" stroke-width="1.7"`,
  ) + line("M-3.4 0Q-1.4 -2.4 0 0Q1.4 2.4 3.4 0", BARK.deep, 1.3);
const jerkin = (k: Kit, dir: RedesignView) =>
  seat(k, dir, BARK) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: LEAVES[1],
    ink: INK,
    folds: [],
    sewnOn: (_, on) =>
      leaves(on) +
      belt(on, dir, { v: 146, wide: 6, leather: BARK, ink: INK, buckle }),
  });

/**
 * Pangrove "Leaf Ranger": the forest's own guard, in a jerkin of overlapping
 * leaves, a crown of leaves, and a boomerang whose veins are alight.
 */
export const PANGROVE: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, BARK),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => jerkin(k, dir) },
      flame: { keep: "", over: (k) => leafCrown(k, dir) },
    };
  },
};
