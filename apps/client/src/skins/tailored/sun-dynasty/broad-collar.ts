import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { lit } from "../glow";
import type { Kit } from "../types";
import { GOLD } from "./metal";

/**
 * The broad collar the whole court wears: rows of upright beads round the
 * neck, a thread of gold between each two, a fringe of drops along its edge.
 * From behind it is tied, and a gold weight hangs down the back to hold it.
 */
export interface BroadCollar {
  /** The rows' colors, from the neck outward. */
  rows: readonly string[];
  drops: string;
  ink: string;
  /** Where the weight's tassel ends its color. */
  weight?: string;
  /** Its outer edge, moved in or out from the usual one. */
  wide?: number;
}
interface Fit {
  inner: readonly Pt[];
  outer: readonly Pt[];
}
const FITS: Record<RedesignView, Fit> = {
  down: {
    inner: [
      [80, 108],
      [88, 115.6],
      [100, 118.6],
      [112, 115.6],
      [120, 108],
    ],
    outer: [
      [74, 117],
      [84, 126.6],
      [100, 131.4],
      [116, 126.6],
      [126, 117],
    ],
  },
  left: {
    inner: [
      [80, 108],
      [87, 115.6],
      [98, 118.4],
      [110, 115.6],
      [116, 108],
    ],
    outer: [
      [75.6, 118],
      [83, 127.4],
      [97, 131.6],
      [111, 127],
      [120.6, 116.4],
    ],
  },
  up: {
    inner: [
      [80, 104],
      [88, 109.6],
      [100, 111.6],
      [112, 109.6],
      [120, 104],
    ],
    outer: [
      [74, 116],
      [84, 125],
      [100, 129],
      [116, 125],
      [126, 116],
    ],
  },
};
const n = (v: number) => +v.toFixed(1);
/** Along the collar (0 to 1), and out from the neck (0 to 1). */
const placed = ({ inner, outer }: Fit) => {
  const at = (run: readonly Pt[], u: number): Pt => {
    const on = u * (run.length - 1),
      i = Math.min(run.length - 2, Math.floor(on)),
      t = on - i,
      [p0, p1, p2, p3] = [i - 1, i, i + 1, i + 2].map(
        (j) => run[Math.max(0, Math.min(run.length - 1, j))],
      );
    const axis = (a: 0 | 1) =>
      p1[a] +
      0.5 *
        t *
        (p2[a] -
          p0[a] +
          t *
            (2 * p0[a] -
              5 * p1[a] +
              4 * p2[a] -
              p3[a] +
              t * (3 * (p1[a] - p2[a]) + p3[a] - p0[a])));
    return [axis(0), axis(1)];
  };
  return (u: number, out: number): Pt => {
    const a = at(inner, u),
      b = at(outer, u);
    return [n(a[0] + (b[0] - a[0]) * out), n(a[1] + (b[1] - a[1]) * out)];
  };
};
const POINTS = 11;
export function broadCollar(
  k: Kit,
  dir: RedesignView,
  { rows, drops, ink, weight = drops, wide = 0 }: BroadCollar,
) {
  const spot = placed(FITS[dir]),
    end = 1 + wide / 18;
  const run = (out: number) =>
    Array.from({ length: POINTS }, (_, i) => spot(i / (POINTS - 1), out * end));
  const level = (out: number) => smooth(run(out), false);
  const band = (from: number, to: number) =>
    `${level(from)}${smooth([...run(to)].reverse(), false).replace("M", "L")}Z`;
  const step = 1 / rows.length;
  const beads = (row: number) => {
    const count = 14 + row * 4;
    return Array.from({ length: count - 1 }, (_, i) => {
      const u = (i + 1) / count;
      return `M${spot(u, row * step * end).join(" ")}L${spot(u, (row + 1) * step * end).join(" ")}`;
    }).join("");
  };
  const fringe = Array.from({ length: 13 }, (_, i) => {
    const [x, y] = spot((i + 0.5) / 13, end + 0.07),
      drop =
        dot(x, y + 1, 2.4, 2.9, ink) +
        dot(x, y + 0.8, 1.5, 2, i % 2 ? GOLD.base : drops) +
        dot(x - 0.5, y - 0.2, 0.5, 0.7, "#ffffff", 0.9);
    return i % 2 ? drop : lit(drop, drops, "twinkle");
  }).join("");
  const [cx] = spot(0.5, 1);
  return (
    fringe +
    k.form(
      band(0, 1),
      rows[0],
      rows
        .map(
          (color, i) =>
            flat(band(i * step, (i + 1) * step), color) +
            line(beads(i), ink, 0.9, 0.42),
        )
        .join("") +
        // The gold threads between the rows, and the light on the beads.
        rows
          .map((_, i) => line(level(i * step + 0.02), GOLD.base, i ? 1.7 : 2.6))
          .join("") +
        line(level(0.98), GOLD.deep, 3.6) +
        line(level(0.96), GOLD.base, 2.5) +
        flat(
          band(0, 1),
          k.linear(
            "collarlight",
            [72, 116, 128, 134],
            [
              [0, "#ffffff", 0.34],
              [0.35, "#ffffff", 0],
              [0.7, ink, 0],
              [1, ink, 0.4],
            ],
          ),
        ) +
        flat(
          "M50 90H150V128H50Z",
          k.linear(
            "collarshade",
            [0, 110, 0, 126],
            [
              [0, ink, 0.6],
              [1, ink, 0],
            ],
          ),
        ),
      {
        outline: `${level(1)}M${spot(0, 0).join(" ")}L${spot(0, end).join(" ")}M${spot(1, 0).join(" ")}L${spot(1, end).join(" ")}`,
      },
    ) +
    (dir === "up" ? counterweight(k, [cx, 127.6], weight, ink) : "")
  );
}
/** The weight on its two cords, a tassel of beads at its foot. */
const counterweight = (k: Kit, [x, y]: Pt, color: string, ink: string) =>
  line(`M${x} ${y + 17}V${y + 25}`, ink, 4.6) +
  line(`M${x} ${y + 17}V${y + 25}`, color, 2.4) +
  k.form(
    `M${x - 3} ${y - 1}H${x + 3}L${x + 4.4} ${y + 11}Q${x + 6.4} ${y + 18.6} ${x} ${y + 19}Q${x - 6.4} ${y + 18.6} ${x - 4.4} ${y + 11}Z`,
    k.linear(
      "weight",
      [x - 5, y, x + 5, y + 6],
      [
        [0, GOLD.lit],
        [0.45, GOLD.base],
        [1, GOLD.deep],
      ],
    ),
    dot(x, y + 13.4, 2.6, 2.6, color) +
      dot(x - 0.8, y + 12.6, 0.8, 0.8, "#ffffff", 0.9) +
      line(`M${x - 2.4} ${y + 4}H${x + 2.4}`, GOLD.deep, 1.1),
    { kind: "seam" },
  );
