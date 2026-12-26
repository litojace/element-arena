import type { RedesignView } from "../../champion-redesign/registry";
import { clothFill, type Fabric } from "./fabric";
import type { Piece, TailoredLayers } from "./types";

/** One plain leg, a hand's breadth of it past a long gown. */
const leg =
  (x: number, cloth: Fabric): Piece =>
  (k) =>
    k.form(
      `M${x - 13} 150H${x + 13}Q${x + 15} 162 ${x + 14.6} 171Q${x} 174.6 ${x - 14.6} 171Q${x - 15} 162 ${x - 13} 150Z`,
      clothFill(k, "leg", cloth, [x - 14, 158, x + 14, 166]),
      "",
    );
/** The trousers under a gown, on the shared build's legs. */
export const trousersOf = (
  dir: RedesignView,
  cloth: Fabric,
): TailoredLayers => {
  const [left, right] = dir === "left" ? [88, 112] : [83, 117];
  return {
    legL: { over: leg(left, cloth) },
    legR: { over: leg(right, cloth) },
  };
};
