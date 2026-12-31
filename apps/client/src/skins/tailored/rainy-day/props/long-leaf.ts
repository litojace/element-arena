import {
  alongSpine,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";
import type { Kit } from "../../types";

/**
 * A long pointed leaf on its own stem, arched over like a roof: it rises from
 * the stem, bows outward and hangs its tip, where the rain runs off.
 * Drawn upright from (0, 0), the cut end of the stem.
 */
export interface LongLeaf {
  green: Fabric;
  ink: string;
  /** From the stem to the tip, straight across. */
  reach: number;
  /** Half its width where it is widest. */
  half: number;
  /** The side its tip hangs to: 1 is the viewer's right. */
  way: 1 | -1;
}
/** How wide it is along its rib: narrow at the stem, a point at the tip. */
const WIDTH = [0.12, 0.62, 0.95, 1, 0.86, 0.58, 0.28, 0];
const n = (v: number) => +v.toFixed(1);

export const longLeaf = (
  k: Kit,
  long: number,
  { green, ink, reach, half, way }: LongLeaf,
) => {
  const at = (x: number, y: number): [number, number, number] => [
    way * x * reach,
    -long + y * reach,
    0,
  ];
  const rib = [at(0, 0.34), at(0.2, -0.04), at(0.6, -0.12), at(1, 0.22)];
  const spots = alongSpine(rib, WIDTH.length);
  /** A spot on the leaf: `side` 1 is its upper edge, -1 the one below. */
  const on = (i: number, side: number): Pt => {
    const { x, y, dx, dy } = spots[i],
      off = WIDTH[i] * half * side * way;
    return [n(x + dy * off), n(y - dx * off)];
  };
  const rows = WIDTH.map((_, i) => i),
    edge = (side: number) =>
      smooth(
        rows.map((i) => on(i, side)),
        false,
      ),
    back = smooth(rows.map((i) => on(i, -1)).reverse(), false);
  const middle = edge(0),
    veins = [1, 2, 3, 4, 5]
      .flatMap((i) =>
        [1, -1].map(
          (side) =>
            `M${on(i, 0).join(" ")}L${on(Math.min(i + 1, 6), side * 0.8).join(" ")}`,
        ),
      )
      .join("");
  const stem = `M0 0Q3 ${n(-long * 0.45)} ${on(0, 0).join(" ")}`;
  return (
    line(stem, ink, 6.4) +
    line(stem, green.base, 3.8) +
    line(
      `M-.4 -3Q2.2 ${n(-long * 0.45)} ${on(0, 0.4).join(" ")}`,
      green.light,
      1.1,
      0.8,
    ) +
    k.form(
      `${edge(1)}L${back.slice(1)}Z`,
      k.linear(
        "leaf",
        [0, -long - reach * 0.4, way * reach * 0.3, -long + reach * 0.3],
        [
          [0, green.light],
          [0.45, green.base],
          [1, green.deep],
        ],
      ),
      // The half below the rib is turned from the light.
      flat(`${middle}L${back.slice(1)}Z`, green.deep, 0.42) +
        line(veins, green.deep, 1.5, 0.6) +
        line(middle, green.deep, 3.2, 0.6) +
        line(middle, green.light, 1.6, 0.95),
    )
  );
};
