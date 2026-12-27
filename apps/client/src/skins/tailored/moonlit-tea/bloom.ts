import { flat, group, line, path } from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/** A blossom seen face on: one petal, turned round its heart. */
export interface Bloom {
  /** One petal, from (0, 0) up. */
  petal: string;
  count: number;
  /** How far a petal reaches. */
  reach: number;
  /** Its color at the heart, along it and at its tip. */
  colors: readonly [heart: string, along: string, tip: string];
  ink: string;
  /** A line down each petal. */
  vein?: string;
  turn?: number;
}
export const bloom = (
  k: Kit,
  name: string,
  { petal, count, reach, colors, ink, vein, turn = 0 }: Bloom,
) => {
  const one =
    path(
      petal,
      k.radial(
        name,
        [0, 0, reach],
        [
          [0, colors[0]],
          [0.45, colors[1]],
          [1, colors[2]],
        ],
      ),
      ` stroke="${ink}" stroke-width="1.7"`,
    ) +
    (vein ? line(`M0 ${-reach * 0.24}V${-reach * 0.66}`, vein, 1, 0.7) : "");
  return Array.from({ length: count }, (_, i) =>
    group(one, `rotate(${turn + (360 / count) * i})`),
  ).join("");
};
/** The same, printed flat on cloth in one color. */
export const printedBloom = (petal: string, count: number, color: string) =>
  Array.from({ length: count }, (_, i) =>
    group(flat(petal, color), `rotate(${(360 / count) * i})`),
  ).join("");
/** A leaf from its stalk at (0, 0), `turn` round. */
export const leaf = (
  turn: number,
  ink: string,
  { long = 16, wide = 5, base = "#5f9d55", rib = "#c3e29a" } = {},
) =>
  group(
    path(
      `M0 0Q${-wide * 1.5} ${-long * 0.45} 0 ${-long}Q${wide * 1.5} ${-long * 0.45} 0 0Z`,
      base,
      ` stroke="${ink}" stroke-width="1.7"`,
    ) + line(`M0 -2V${-long * 0.78}`, rib, 1.1, 0.9),
    `rotate(${turn})`,
  );
