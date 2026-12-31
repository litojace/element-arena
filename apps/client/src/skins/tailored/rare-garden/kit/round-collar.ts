import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { neckOf } from "../../neon-campus/props/shirt-collar";
import type { Kit } from "../../types";

/** In profile the far half is seen turned away. */
const FAR = 0.6;
/** A soft round collar, two halves that meet at the throat. */
export const roundCollar = (k: Kit, dir: RedesignView, cloth: Fabric) => {
  if (dir === "up")
    return k.form(
      "M74 107Q100 117 126 107L129 116Q100 131 71 116Z",
      clothFill(k, "collar", cloth, [74, 110, 126, 124]),
      line("M73 115Q100 128 127 115", cloth.deep, 1.1, 0.6),
    );
  const x = neckOf(dir);
  const half = (way: 1 | -1) => {
    const s = way * (way < 0 && dir === "left" ? FAR : 1),
      at = (dx: number, y: number) => `${+(x + dx * s).toFixed(1)} ${y}`;
    return k.form(
      `M${at(0, 117)}L${at(18, 106)}L${at(27, 110)}Q${at(30, 119)} ${at(20, 125)}Q${at(8, 130)} ${at(0, 117)}Z`,
      clothFill(k, way < 0 ? "collarl" : "collarr", cloth, [
        x - 20,
        110,
        x + 22,
        126,
      ]),
      line(
        `M${at(3, 120)}Q${at(9, 126.4)} ${at(18, 122.6)}Q${at(26, 118)} ${at(25, 111)}`,
        cloth.deep,
        1.1,
        0.6,
      ),
    );
  };
  return half(-1) + half(1);
};
