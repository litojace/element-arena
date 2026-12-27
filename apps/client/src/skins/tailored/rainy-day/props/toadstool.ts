import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";
import type { Kit } from "../../types";

/**
 * A big toadstool picked with its stem, held up like an umbrella: a round red
 * cap with pale spots, its gills under the edge, a frill on the stem. Drawn
 * upright from (0, 0), the foot of the stem.
 */
export interface Toadstool {
  cap: Fabric;
  /** The stem, the gills and the spots. */
  pale: Fabric;
  radius: number;
}
/** Where the spots are, as shares of its radius, and how large. */
const SPOTS: readonly (readonly [x: number, y: number, r: number])[] = [
  [-0.62, -0.2, 0.13],
  [-0.24, -0.52, 0.17],
  [0.3, -0.28, 0.2],
  [0.1, -0.86, 0.1],
  [0.72, -0.08, 0.11],
  [-0.2, 0, 0.09],
];
const n = (v: number) => +v.toFixed(1);

export const toadstool = (
  k: Kit,
  long: number,
  { cap, pale, radius: r }: Toadstool,
) => {
  const y = -long + r * 0.4,
    at = (x: number, up: number) => `${n(x * r)} ${n(y + up * r)}`;
  const stem = `M-3 1Q-2 ${n(y * 0.5)} -3.4 ${n(y + 4)}H3.4Q2 ${n(y * 0.5)} 3.6 1Q0 4 -3 1Z`;
  const gills = `M${at(-1, 0)}Q${at(0, 0.52)} ${at(1, 0)}Q${at(0, -0.3)} ${at(-1, 0)}Z`;
  const rays = [-0.72, -0.44, -0.16, 0.16, 0.44, 0.72]
    .map((u) => `M${at(u * 0.3, 0.02)}L${at(u, 0.3)}`)
    .join("");
  return (
    path(gills, pale.base) +
    k.cut(line(rays, pale.deep, 1.3, 0.8), gills) +
    path(stem, pale.base, ' stroke-width="1.9"') +
    line(`M-1.2 -3V${n(y + 12)}`, pale.light, 1.4, 0.9) +
    line(`M1.9 -2V${n(y + 12)}`, pale.deep, 1.2, 0.6) +
    // The frill left on the stem where the cap opened.
    path(
      `M-6.4 ${n(y + r * 0.62)}Q0 ${n(y + r * 0.46)} 6.4 ${n(y + r * 0.62)}Q3.4 ${n(y + r * 0.72)} 0 ${n(y + r * 0.68)}Q-3.4 ${n(y + r * 0.72)} -6.4 ${n(y + r * 0.62)}Z`,
      pale.base,
      ' stroke-width="1.6"',
    ) +
    k.form(
      `M${at(-1.03, 0.05)}Q${at(-1.02, -1.08)} ${at(0, -1.1)}Q${at(1.02, -1.08)} ${at(1.03, 0.05)}Q${at(0.9, 0.17)} ${at(0.6, 0.12)}Q${at(0, 0.32)} ${at(-0.6, 0.12)}Q${at(-0.9, 0.17)} ${at(-1.03, 0.05)}Z`,
      k.linear(
        "cap",
        [-r * 0.8, y - r, r * 0.8, y + r * 0.1],
        [
          [0, cap.light],
          [0.36, cap.base],
          [1, cap.deep],
        ],
      ),
      SPOTS.map(
        ([x, up, size]) =>
          dot(
            n(x * r),
            n(y + up * r + 0.8),
            n(size * r),
            n(size * r * 0.86),
            cap.deep,
          ) +
          dot(
            n(x * r),
            n(y + up * r),
            n(size * r),
            n(size * r * 0.86),
            pale.base,
          ),
      ).join("") +
        flat(
          `M${at(-0.82, -0.34)}Q${at(-0.7, -0.86)} ${at(-0.2, -0.98)}Q${at(-0.56, -0.72)} ${at(-0.66, -0.3)}Z`,
          "#ffffff",
          0.45,
        ),
    )
  );
};
