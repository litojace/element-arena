import { dot, flat, group, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { BROWN, INK, LEAF, SUN } from "./cloth";

const petals = (count: number, r: number, wide: number, turn = 0) =>
  Array.from({ length: count }, (_, i) => {
    const a = ((i + turn) * 2 * Math.PI) / count,
      at = (d: number, off: number) =>
        `${(Math.cos(a + off) * d).toFixed(1)} ${(Math.sin(a + off) * d).toFixed(1)}`;
    return `M0 0L${at(r * 0.62, -wide)}Q${at(r * 0.94, -wide * 0.5)} ${at(r, 0)}Q${at(r * 0.94, wide * 0.5)} ${at(r * 0.62, wide)}Z`;
  }).join("");
/** Its rays, two rings of them. */
const rays =
  path(petals(11, 13, 0.27, 0.5), "#f0a020", ' stroke-width="1.1"') +
  path(petals(11, 12.4, 0.25), SUN.base, ' stroke-width="1.1"');
const SEEDS = [
  [-2, -1.4],
  [0, -2.6],
  [2, -1.2],
  [-1, 0.8],
  [1.2, 1],
  [0, 2.8],
];
/** A sunflower round (0, 0), 13 to the tip of a ray. */
export const sunflower =
  rays +
  dot(0, 0, 5.8, 5.8, INK) +
  dot(0, 0, 4.7, 4.7, BROWN) +
  flat(
    SEEDS.map(
      ([x, y]) => `M${x - 0.6} ${y}a.6 .6 0 1 0 1.2 0a.6 .6 0 1 0 -1.2 0`,
    ).join(""),
    "#d99a4a",
  );
/** The same from its back: the green cup it grows from. */
const fromBehind =
  rays +
  path(petals(6, 8, 0.44), LEAF, ' stroke-width="1.1"') +
  dot(0, 0, 2.4, 2.4, INK);
/** Two leaves under it. */
const leaves = path(
  "M-4 6Q-18 10 -19 -1Q-9 -4 -2 4ZM4 7Q12 18 20 11Q15 2 5 3Z",
  LEAF,
  ' stroke-width="1.7"',
);
/** By its left ear, its face to the front. */
const PLACE: Record<RedesignView, string> = {
  down: "translate(122 64) rotate(10) scale(1.12)",
  left: "translate(103 63) rotate(-6) scale(1.08 1.12)",
  up: "translate(78 63) rotate(-10) scale(-1.12 1.12)",
};
export const flowerByEar = (dir: RedesignView) =>
  group(
    leaves +
      path(petals(11, 14.6, 0.3), INK, ' stroke-width="1.6"') +
      (dir === "up" ? fromBehind : sunflower),
    PLACE[dir],
  );
