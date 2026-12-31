import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sideOf, type Cut } from "../../alma-mexicana/garment";
import { bodice } from "../../bodice";
import type { Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { fading, headShade } from "../../folds";
import type { Kit } from "../../types";

/**
 * A garment filled with down or thick with fleece: cut like the others, but
 * between two seams its sides swell out.
 */
export interface Puffed {
  cut: Cut;
  cloth: Fabric;
  ink: string;
  /** Where its sides are drawn in, from the shoulder to the hem. */
  seams: readonly number[];
  /** How far it swells between two of them. */
  swell: number;
  /** Its sleeves come out from under it, as one cloth; without them it is a vest. */
  sleeved?: boolean;
  /** Over the cloth, under the head's shade. */
  worn: (k: Kit, on: Drape) => string;
}
/** How far down the head shades it. */
const SHADE = [112, 128] as const;
const n = (v: number) => +v.toFixed(1);
const outlineOf = (
  on: Drape,
  side: "front" | "side",
  seams: readonly number[],
  swell: number,
) => {
  const [a, b] = side === "front" ? [85, 115] : [88, 112];
  const down = (way: 1 | -1): Pt[] =>
    seams.map((v) => [n(on.spot(way, v).x), v]);
  const bulge = (from: Pt, to: Pt, way: 1 | -1) =>
    `Q${n((from[0] + to[0]) / 2 + way * swell * 2)} ${n((from[1] + to[1]) / 2)} ${to.join(" ")}`;
  const left = down(-1),
    right = down(1).reverse();
  const run = (points: readonly Pt[], way: 1 | -1) =>
    points
      .slice(1)
      .map((p, i) => bulge(points[i], p, way))
      .join("");
  const foot = seams[seams.length - 1],
    { x: middle, y: low } = on.spot(0, foot),
    half = (on.spot(1, foot).x - on.spot(-1, foot).x) / 2;
  const hem = `Q${n(middle - half / 2)} ${n(low)} ${n(middle)} ${n(low)}Q${n(middle + half / 2)} ${n(low)} ${right[0].join(" ")}`;
  return `M${a} 107Q${n(left[0][0] + 4)} 111 ${left[0].join(" ")}${run(left, -1)}${hem}${run(right, 1)}Q${n(right[right.length - 1][0] - 4)} 111 ${b} 107Z`;
};
export const puffed = (
  k: Kit,
  dir: RedesignView,
  { cut, cloth, ink, seams, swell, sleeved = false, worn }: Puffed,
) => {
  const side = sideOf(dir),
    on = cut.on[side],
    shape = outlineOf(on, side, seams, swell),
    hem = seams[seams.length - 1];
  const fill = clothFill(k, "puffed", cloth, [68, 118, 134, 150]),
    filled =
      worn(k, on) +
      fading(k, "pfar", on.down(1, 114, hem + 6), 13, cloth.deep, 0.55, true);
  if (sleeved && side === "front")
    return bodice(k, shape, fill, filled, { fabric: cloth, ink, shade: SHADE });
  return k.form(shape, fill, filled + headShade(k, cloth, SHADE), {
    outline: sleeved ? shape.replace(/Z$/, "") : shape,
  });
};
/** A seam sewn through the down: the hollow it draws in, the light on the swell below. */
export const drawnIn = (on: Drape, { deep, light }: Fabric, v: number) =>
  line(on.level(v - 0.6), deep, 4.4, 0.32) +
  line(on.level(v), deep, 1.6, 0.85) +
  line(on.level(v + 3, -0.8, 0.45), light, 2.2, 0.85);
