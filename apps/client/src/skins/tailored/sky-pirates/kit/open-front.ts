import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";

/** From the neck down: how far each edge stands from the middle, at a height. */
export type FrontEdge = readonly (readonly [u: number, v: number])[];
export interface OpenFront {
  edge: FrontEdge;
  /** What is worn under the coat, and what is sewn on that. */
  under: Fabric;
  inner?: string;
  /** Laid along both edges. */
  trim: (d: string) => string;
  /**
   * The front folded back on itself from the neck: how far out it reaches, at
   * what height, and where the fold ends.
   */
  lapel?: { cloth: Fabric; out: number; at: number; to: number };
}
const clamped = (u: number) => Math.max(-0.99, Math.min(0.99, u));

/**
 * A coat hanging open, on the coat's own cloth: what is under it shows between
 * its two edges, `c` the middle of the front.
 */
export const openFront = (
  k: Kit,
  on: Drape,
  c: number,
  { edge, under, inner = "", trim, lapel }: OpenFront,
) => {
  const at = (u: number, v: number): Pt => {
    const { x, y } = on.spot(clamped(c + u), v);
    return [x, y];
  };
  const run = (way: 1 | -1) => edge.map(([u, v]) => at(way * u, v));
  const left = run(-1),
    right = run(1),
    [, low] = edge[edge.length - 1],
    [fx, fy] = at(0, low + 6);
  const opening = `${smooth(left, false)}L${fx.toFixed(1)} ${fy.toFixed(1)}${smooth([...right].reverse(), false).replace("M", "L")}Z`;
  const edges = smooth(left, false) + smooth(right, false);
  const [topU, topV] = edge[0];
  const turned = (way: 1 | -1) => {
    if (!lapel) return "";
    const { cloth, out, at: height, to } = lapel;
    const inside = edge
      .filter(([, v]) => v < to)
      .map(([u, v]) => at(way * u, v));
    const endU = edge.find(([, v]) => v >= to)?.[0] ?? topU;
    const outline = `${smooth([...inside, at(way * endU, to)], false)}L${at(
      way * (endU + out),
      height,
    )
      .map((v) => v.toFixed(1))
      .join(" ")}L${at(way * (topU + out * 0.72), topV)
      .map((v) => v.toFixed(1))
      .join(" ")}Z`;
    return k.form(
      outline,
      clothFill(k, way < 0 ? "lapl" : "lapr", cloth, [76, 114, 124, 138]),
      trim(outline),
    );
  };
  return (
    k.cut(
      flat(opening, clothFill(k, "under", under, [78, 116, 122, 150])) +
        inner +
        line(edges, under.deep, 9, 0.35),
      opening,
    ) +
    trim(edges) +
    turned(-1) +
    turned(1)
  );
};
