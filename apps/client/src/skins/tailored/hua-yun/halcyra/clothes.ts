import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import type { Kit, TailorView } from "../../types";
import { crossedJacket } from "../crossed-jacket";
import { WAIST } from "../middle-jacket";
import { sash } from "../sash";
import { horseFaceSkirt } from "../skirt";
import { CREAM, INK, LEAF, RIBBON, SHADE, TWIG, WILLOW } from "./cloth";

/** A jacket crossed left over right and a skirt with willow twigs, for spring. */
const TWIGS: Record<RedesignView, readonly number[]> = {
  down: [-0.7, -0.14, 0.2, 0.66],
  left: [-0.6, 0.1, 0.56],
  up: [-0.66, -0.2, 0.24, 0.7],
};
/** One twig hanging down the cloth, its long leaves in pairs. */
const twig =
  line("M0 -9Q1.6 0 0 9", TWIG, 1.2) +
  flat(
    [-6, -1, 4]
      .map(
        (y) =>
          `M0.6 ${y}Q-5 ${y + 1} -5.4 ${y + 6.4}Q-0.6 ${y + 5} 0.6 ${y}ZM0.8 ${y + 2}Q5.6 ${y + 3} 5.8 ${y + 8}Q1.4 ${y + 6.6} 0.8 ${y + 2}Z`,
      )
      .join(""),
    LEAF,
  );
const willow = (on: Drape, dir: RedesignView) =>
  TWIGS[dir].map((u) => sewn(twig, on.spot(u, 152), 0.86)).join("");
const jacket = crossedJacket({
  cloth: WILLOW,
  collar: CREAM,
  neck: CREAM.base,
  ink: INK,
  cut: WAIST,
  foot: 147,
  shade: SHADE,
  worked: (lineAt) => line(lineAt(0.4), LEAF, 1.2),
  over: (k, on, dir) =>
    sash(k, on, dir, { cloth: RIBBON, from: 140, to: 146, tip: "#ffe6ec" }),
});
export const clothes = (view: TailorView) => (k: Kit) =>
  horseFaceSkirt(k, view.dir, {
    cloth: CREAM,
    band: WILLOW.base,
    edge: LEAF,
    worn: willow,
  }) + jacket(k, view);
