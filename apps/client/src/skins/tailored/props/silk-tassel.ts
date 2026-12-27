import {
  line,
  oval,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/** The quả thao of a palm hat: silk cords, a gold-bound knot, a long tassel. */
const SILK = { base: "#2b2130", lit: "#8a7a98", ink: "#130c18" } as const;
const GOLD = { base: "#e8b23c", lit: "#fff0b0", deep: "#8a5a16" } as const;

/** A few silk cords side by side along the points. */
const cords = (points: readonly Pt[], width = 3) => {
  const run = (by: number) =>
    smooth(
      points.map(([x, y]): Pt => [x + by, y]),
      false,
    );
  return (
    line(run(0), SILK.ink, width + 1.8) +
    line(run(0), SILK.base, width) +
    line(run(-width * 0.22), SILK.lit, width * 0.26, 0.85) +
    line(run(width * 0.24), SILK.lit, width * 0.18, 0.4)
  );
};

/** Two cords to a gold-bound knot, and the long tassel under it. */
export function silkTassel(k: Kit, name: string, from: Pt, to: Pt, long = 17) {
  const [x, y] = to;
  const skirt = `M${x - 3} ${y + 4}Q${x - 5.4} ${y + long * 0.6} ${x - 5} ${y + long}Q${x} ${y + long + 2.4} ${x + 5} ${y + long}Q${x + 5.4} ${y + long * 0.6} ${x + 3} ${y + 4}Z`;
  const strands = [-2.6, -0.9, 0.9, 2.6]
    .map(
      (by) =>
        `M${x + by * 0.6} ${y + 6}Q${x + by * 1.2} ${y + long * 0.6} ${x + by * 1.25} ${y + long}`,
    )
    .join("");
  return (
    cords([from, [(from[0] + x) / 2 - 1, (from[1] + y) / 2], [x, y]], 2.6) +
    k.form(
      skirt,
      k.linear(
        name,
        [x - 5, 0, x + 5, 0],
        [
          [0, SILK.base],
          [0.3, SILK.lit],
          [0.5, SILK.base],
          [1, SILK.ink],
        ],
      ),
      line(strands, SILK.ink, 0.9, 0.7),
    ) +
    path(
      `M${x - 3.2} ${y + 3}h6.4v3.4q-3.2 1.4 -6.4 0Z`,
      GOLD.base,
      ' stroke-width="1.2"',
    ) +
    oval(
      x,
      y,
      4.3,
      4.1,
      k.radial(
        `${name}ball`,
        [x - 1.4, y - 1.6, 6],
        [
          [0, GOLD.lit],
          [0.45, GOLD.base],
          [1, GOLD.deep],
        ],
      ),
      ' stroke-width="1.5"',
    ) +
    line(
      `M${x - 3.6} ${y - 0.6}Q${x} ${y + 2} ${x + 3.6} ${y - 0.6}M${x - 2.4} ${y - 2.8}Q${x} ${y - 1} ${x + 2.4} ${y - 2.8}`,
      GOLD.deep,
      0.8,
      0.8,
    )
  );
}
