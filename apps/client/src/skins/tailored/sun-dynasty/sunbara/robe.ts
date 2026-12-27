import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, headShade, hem } from "../../folds";
import { sideOf, type Side } from "../../hua-yun/middle-jacket";
import { pleated } from "../../pleats";
import type { Kit } from "../../types";
import { GOLD, LINEN } from "../metal";
import { BLUE, SHADE, STRIPED } from "./cloth";

/** A long robe of the finest linen, pleated all over, for a loaf of a body. */
export const CUT: Record<Side, string> = {
  front:
    "M72 111L128 111Q140 122 146.4 138Q151.4 152 153.4 165Q126 171 100 171Q74 171 46.6 165Q48.6 152 53.6 138Q60 122 72 111Z",
  side: "M84 111H121Q140 122 148.6 136Q154.4 150 156.6 165Q133 170.8 110 170.8Q86 170.8 61.6 165Q62.4 152 64.6 142Q71 123 84 111Z",
};
const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.6, 146.4, 6],
    [165, 46.6, 153.4, 7],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 149.4, 6],
    [165, 61.6, 156.6, 6.8],
  ]),
};
/** The stiff apron, wide at the hem; it is not seen from behind. */
const APRON = {
  down: { top: [-0.12, 0.12], foot: [-0.42, 0.42] },
  left: { top: [-0.78, -0.56], foot: [-0.92, -0.36] },
} as const;
const apron = (k: Kit, on: Drape, dir: "down" | "left") => {
  const { top, foot } = APRON[dir],
    p = (u: number, v: number) => {
      const { x, y } = on.spot(u, v);
      return `${x.toFixed(1)} ${y.toFixed(1)}`;
    },
    d = `M${p(top[0], 144)}L${p(top[1], 144)}L${p(foot[1], 163)}Q${p((foot[0] + foot[1]) / 2, 164.6)} ${p(foot[0], 163)}Z`,
    level = (v: number) => on.level(v);
  return k.form(
    d,
    clothFill(k, "apron", STRIPED, [80, 146, 120, 162]),
    line(level(150) + level(155) + level(160), BLUE, 2.4) +
      line(d, GOLD.deep, 4.4) +
      line(d, GOLD.base, 3),
    { kind: "seam" },
  );
};
export const robe = (dir: RedesignView) => (k: Kit) => {
  const side = sideOf(dir),
    on = ROUND[side];
  return (
    k.form(
      CUT[side],
      clothFill(k, "robe", LINEN, [56, 124, 150, 156]),
      pleated(on, 21, 0.7).relief(108, 172, LINEN.deep, LINEN.light) +
        hem(on.level(163.6), LINEN, GOLD.base, GOLD.lit, 2) +
        fading(
          k,
          "robefar",
          on.down(0.99, 112, 172),
          16,
          LINEN.deep,
          0.65,
          true,
        ) +
        flat(on.band(142, 146.4), GOLD.base) +
        line(on.level(142) + on.level(146.4), GOLD.deep, 1.2) +
        headShade(k, LINEN, SHADE),
    ) + (dir === "up" ? "" : apron(k, on, dir))
  );
};
