import { flat, line, smooth, type Pt } from "../../champion-redesign/kit";
import type { RedesignView } from "../../champion-redesign/registry";
import { clothFill, type Fabric } from "./fabric";
import { hem } from "./folds";
import type { Kit, Piece, TailoredLayers } from "./types";

/** One plain leg, a hand's breadth of it past a long gown. */
const leg =
  (x: number, cloth: Fabric): Piece =>
  (k) =>
    k.form(
      `M${x - 13} 150H${x + 13}Q${x + 15} 162 ${x + 14.6} 171Q${x} 174.6 ${x - 14.6} 171Q${x - 15} 162 ${x - 13} 150Z`,
      clothFill(k, "leg", cloth, [x - 14, 158, x + 14, 166]),
      "",
    );
/** One leg rolled above the knee, the roll as thick as the cloth in it. */
const rolledLeg =
  (x: number, cloth: Fabric): Piece =>
  (k) =>
    k.form(
      `M${x - 13} 148H${x + 13}L${x + 15} 160Q${x} 164 ${x - 15} 160Z`,
      clothFill(k, "leg", cloth, [x - 14, 152, x + 14, 160]),
      "",
    ) +
    k.form(
      `M${x - 15.4} 158.4Q${x} 162.4 ${x + 15.4} 158.4Q${x + 17} 161.4 ${x + 15.6} 164.4Q${x} 168.6 ${x - 15.6} 164.4Q${x - 17} 161.4 ${x - 15.4} 158.4Z`,
      clothFill(k, "roll", cloth, [x - 14, 158, x + 14, 167]),
      line(
        `M${x - 15} 161.6Q${x} 165.6 ${x + 15} 161.6`,
        cloth.deep,
        1.1,
        0.75,
      ) +
        line(
          `M${x - 13} 160.4Q${x} 164.2 ${x + 12} 160.6`,
          cloth.light,
          1,
          0.6,
        ),
    );
/** The trousers under a gown, on the shared build's legs. */
export const trousersOf = (
  dir: RedesignView,
  cloth: Fabric,
  rolled = false,
): TailoredLayers => {
  const [left, right] = dir === "left" ? [88, 112] : [83, 117],
    cut = rolled ? rolledLeg : leg;
  return {
    legL: { over: cut(left, cloth) },
    legR: { over: cut(right, cloth) },
  };
};
/**
 * Their seat, for the body's layer: a coat that ends above the belly leaves it
 * in sight, in the coat's own shade.
 */
export const seatOf = (
  k: Kit,
  dir: RedesignView,
  cloth: Fabric,
  bottom = 164,
  /** Behind, their waist cut to dip under the root of a tail. */
  waist?: readonly Pt[],
) => {
  const [from, to] = dir === "left" ? [72, 131] : [70, 130];
  const top = waist ? smooth(waist, false) : `M${from} 146H${to}`;
  return k.form(
    `${top}V${bottom}Q${(from + to) / 2} ${bottom + 12} ${from + 1} ${bottom}Z`,
    clothFill(k, "seat", cloth, [70, 156, 132, 164]),
    flat("M60 140H140V180H60Z", cloth.deep, 0.55) +
      (waist ? hem(top, cloth, cloth.base, cloth.light, 1.6) : ""),
    { outline: waist ? top : "" },
  );
};
