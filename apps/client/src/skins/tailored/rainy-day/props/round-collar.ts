import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { neckOf } from "../../neon-campus/props/shirt-collar";
import type { Kit } from "../../types";

/** In profile the far half is seen turned away; the near one ends at the arm. */
const FAR = 0.6,
  NEAR = 0.74;
/** A wide flat collar with round ends, turned down over the coat. */
export const roundCollar = (k: Kit, dir: RedesignView, cloth: Fabric) => {
  if (dir === "up")
    return k.form(
      "M70 107Q100 117 130 107Q134 115 129 121Q100 133 71 121Q66 115 70 107Z",
      clothFill(k, "collar", cloth, [72, 110, 128, 126]),
      line("M73 119Q100 129.4 127 119", cloth.deep, 1, 0.6) +
        line("M76 113Q88 118 98 118.6", cloth.light, 2, 0.6),
    );
  const x = neckOf(dir);
  const half = (way: 1 | -1) => {
    const s = way * (dir !== "left" ? 1 : way < 0 ? FAR : NEAR),
      at = (dx: number, y: number) => `${(x + s * dx).toFixed(1)} ${y}`;
    return k.form(
      `M${at(0.4, 116)}L${at(24, 106)}Q${at(31, 113)} ${at(28, 120)}Q${at(20, 129)} ${at(9, 128.6)}Q${at(0.6, 127)} ${at(0.4, 116)}Z`,
      clothFill(k, way < 0 ? "collarl" : "collarr", cloth, [
        x - 26,
        110,
        x + 26,
        127,
      ]),
      line(
        `M${at(2.6, 121)}Q${at(4, 125.8)} ${at(10, 126)}Q${at(19, 126)} ${at(26, 118)}`,
        cloth.deep,
        1,
        0.6,
      ),
    );
  };
  return half(-1) + half(1);
};
