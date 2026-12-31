import { dot, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** A peony, wide open, its middle at (0, 0): three turns of petals round gold. */
const PETAL = { lit: "#ffc2d6", base: "#f0437f", deep: "#a81a58" };
const n = (v: number) => v.toFixed(1);
/** One turn of petals round the peony's heart, each notched like silk. */
const petals = (count: number, r: number, turn: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = turn + (i * Math.PI * 2) / count,
      half = Math.PI / count + 0.12,
      at = (t: number, far: number) =>
        `${n(Math.sin(t) * far)} ${n(-Math.cos(t) * far)}`;
    return `M0 0Q${at(a - half * 1.5, r * 0.8)} ${at(a - half * 0.5, r)}L${at(a, r * 0.88)}L${at(a + half * 0.5, r)}Q${at(a + half * 1.5, r * 0.8)} 0 0Z`;
  }).join("");
export const peony = (k: Kit, r: number) =>
  [
    [7, 1, 0, PETAL.lit],
    [6, 0.76, 0.4, "#ff7fa9"],
    [5, 0.52, 0.1, PETAL.base],
  ]
    .map(([count, size, turn, color]) =>
      path(
        petals(+count, r * +size, +turn),
        `${color}`,
        ` stroke="${PETAL.deep}" stroke-width="1"`,
      ),
    )
    .join("") +
  dot(
    0,
    0,
    r * 0.2,
    r * 0.2,
    k.radial(
      "heart",
      [-0.6, -0.8, r * 0.26],
      [
        [0, "#fff6b8"],
        [1, "#eaa52c"],
      ],
    ),
  );
