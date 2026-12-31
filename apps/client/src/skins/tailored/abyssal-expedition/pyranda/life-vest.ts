import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { buckle } from "../props/buckle";
import { BRASS } from "../props/metal";
import { CORAL, CREAM, INK } from "./cloth";

/** Three fat rolls of float, each bulging past the last seam. */
const VEST: Record<"front" | "side", string> = {
  front:
    "M84 105Q69 110 69 119Q69 123 71 124.6Q64 128 65 135Q65.4 138 67.6 139.4Q62 143 65 151.6Q82 158 100 158Q118 158 135 151.6Q138 143 132.4 139.4Q134.6 138 135 135Q136 128 129 124.6Q131 123 131 119Q131 110 116 105Z",
  side: "M87 105Q73 111 72 120Q72 123.4 74 125Q67 129 68 136Q68.4 138.6 70.4 140Q65 144 67.6 151.6Q84 158 101 158Q119 158 134.6 151.4Q137 143 131.6 139.4Q133.6 138 133.8 135Q134 128 127.4 124.6Q128.6 122 127 118Q123 110 113 105Z",
};
/** Where one roll meets the next. */
const SEAMS = [120, 135];
/** The webbing strap it is pulled tight with. */
const STRAP = 143;
export const lifeVest = (k: Kit, dir: RedesignView) => {
  const side = sideOf(dir),
    on = SHIRT.on[side],
    c = frontOf(dir);
  const rolls = SEAMS.map(
    (v) =>
      line(on.level(v), CORAL.deep, 3) +
      line(on.level(v + 3.4, -0.8, 0.7), CORAL.light, 2, 0.85),
  ).join("");
  const opening = `M${on.spot(c, 104).x} 104L${on.spot(c, 156).x} 158`;
  return k.form(
    VEST[side],
    clothFill(k, "vest", CORAL, [66, 108, 136, 156]),
    rolls +
      line(on.level(111, -0.8, 0.6), CORAL.light, 1.8, 0.7) +
      (dir === "up"
        ? ""
        : line(opening, CORAL.deep, 5.4) + line(opening, CREAM.base, 2.2)) +
      line(on.level(STRAP), INK, 7) +
      line(on.level(STRAP), CREAM.base, 4.4) +
      line(on.level(STRAP + 1), CREAM.deep, 0.9, 0.7) +
      headShade(k, CORAL, [108, 124]) +
      (dir === "up" ? "" : sewn(buckle(BRASS, INK), on.spot(c, STRAP))),
  );
};
