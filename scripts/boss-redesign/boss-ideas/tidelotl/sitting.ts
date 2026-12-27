// How both of Tidelotl's ideas sit: a round belly, two flat feet, and the leaf
// of its tail swept up at its side.
import { vec } from "../../../../apps/client/src/boss-redesign/kit/view";
import {
  plain,
  smooth,
} from "../../../../apps/client/src/boss-redesign/sculpt/materials";
import type { Part } from "../../../../apps/client/src/boss-redesign/sculpt/scene";
import {
  ball,
  curve,
  flow,
  limb,
  near,
  tube,
  type Field,
} from "../../../../apps/client/src/boss-redesign/sculpt/shapes";
import { INK, skin } from "./lotl";

const body: Field = flow([
  [ball(vec(0, 46, 6), vec(62, 48, 48)), 0.1],
  [ball(vec(0, 74, 4), vec(50, 34, 42)), 14],
]);
const foot = (side: number): Field =>
  flow([
    [limb(vec(34 * side, 22, 22), vec(50 * side, 10, 44), 17, 13), 0.1],
    [limb(vec(50 * side, 10, 44), vec(42 * side, 7, 60), 8, 5.5), 4],
    [limb(vec(50 * side, 10, 44), vec(54 * side, 7, 62), 8, 5.5), 3],
    [limb(vec(50 * side, 10, 44), vec(66 * side, 7, 56), 8, 5.5), 3],
  ]);
/** The tail: a leaf of fin on a thick root, swept up at its side. */
const TAIL = curve(
    [
      { x: 30, y: 22, z: -40, r: 22 },
      { x: 82, y: 18, z: -44, r: 17 },
      { x: 124, y: 36, z: -42, r: 11 },
      { x: 146, y: 74, z: -40, r: 6 },
      { x: 150, y: 104, z: -40, r: 2 },
    ],
    7,
  ),
  tail = tube(TAIL),
  fin: Field = (x, y, z) => {
    let best = 1e9,
      i = 0;
    TAIL.forEach((p, k) => {
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < best) [best, i] = [d, k];
    });
    const t = i / (TAIL.length - 1),
      wide = 30 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.88)) ** 0.8;
    return Math.max(best - wide, Math.abs(z + 42) - 2.4) * 0.8;
  },
  veil = plain({
    ramp: ["#8a3a68", "#d8708f", "#ffa9b4", "#ffd9cf", "#fff4e4"],
    sheen: 0.3,
    wet: 0.4,
    rim: 0.4,
  });
export const SITTING: Part[] = [
  {
    name: "body",
    field: near(vec(0, 58, 6), 74, body),
    paint: (h) =>
      skin(
        h,
        smooth(40, 30, Math.hypot(h.p.x, (h.p.y - 52) * 0.7)) *
          smooth(0.1, 0.5, h.seen.z),
      ),
    ink: INK,
  },
  ...[1, -1].map((side): Part => ({
    name: `foot${side}`,
    field: near(vec(48 * side, 12, 44), 42, foot(side)),
    paint: (h) => skin(h, 0, 0.4),
    ink: INK,
    fold: 3,
  })),
  {
    name: "tail",
    field: near(vec(94, 52, -42), 86, tail.field),
    paint: (h) => skin(h, 0, 0.8),
    ink: INK,
  },
  {
    name: "fin",
    field: near(vec(94, 56, -42), 98, fin),
    paint: (h) => {
      const rays = Math.sin((h.p.x * 0.5 - h.p.y * 0.4) * 0.75);
      return veil(h, 0.1 + 0.06 * rays);
    },
    ink: [96, 22, 56],
  },
];
