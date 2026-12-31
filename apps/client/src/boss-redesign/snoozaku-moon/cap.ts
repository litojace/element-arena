// Its nightcap: satin with sewn gold stars and a wool brim, pulled over one
// horn. It hangs over outward with its bob at the end, or stands blown back.
import { vec, type Vec } from "../kit/view";
import { ball, curve, tube, type Bead } from "../sculpt/field";
import type { Part } from "../sculpt/scene";
import { hoop, near, posed, star } from "../sculpt/shapes";
import { BRIM } from "./measures";
import { finishes, type Stuff } from "./palette";

export const CAP_WAYS = ["hanging", "blown"] as const;
export type CapWay = (typeof CAP_WAYS)[number];
const bead = (x: number, y: number, z: number, r: number): Bead => ({
  x,
  y,
  z,
  r,
});
/** The middle of its cloth, from inside the brim to its tip. */
const CLOTH: Record<CapWay, Bead[]> = {
  hanging: [
    bead(68, 222, 0, 25),
    bead(63, 250, 0, 28),
    bead(91, 272, 2, 18),
    bead(119, 260, 5, 11),
    bead(127, 233, 7, 6),
  ],
  blown: [
    bead(68, 222, 0, 25),
    bead(63, 249, 0, 27),
    bead(89, 270, -3, 17.5),
    bead(119, 275, -7, 11),
    bead(145, 266, -10, 6),
  ],
};
/** The cloth's tip: what the bob swings from. */
export const TIP: Record<CapWay, Vec> = {
  hanging: CLOTH.hanging[4],
  blown: CLOTH.blown[4],
};
const MIDDLE = vec(98, 250, 0),
  FOOT = BRIM.y - 4;
/** The front of its cloth over a place: where a star is sewn on. */
function clothAt(
  field: (x: number, y: number, z: number) => number,
  x: number,
  y: number,
  way: 1 | -1,
) {
  let z = 60 * way;
  while (Math.abs(z) > 2 && field(x, y, z) > 0.1)
    z -= way * Math.max(0.1, field(x, y, z) * 0.6);
  return vec(x, y, z);
}
/** Sewn on both of its sides: along the cloth, and how big. */
const SEWN: Record<CapWay, [x: number, y: number, r: number][]> = {
  hanging: [
    [67, 249, 9],
    [97, 268, 6.6],
  ],
  blown: [
    [67, 249, 9],
    [95, 269, 6.6],
  ],
};
export function cap(way: CapWay, m: Stuff): Part[] {
  const { night, wool, gold } = finishes(m),
    cloth = tube(curve(CLOTH[way], 20)),
    ring = posed(BRIM, { tip: Math.PI / 2, roll: 0.16 });
  return [
    {
      name: "cap",
      field: near(MIDDLE, 74, (x, y, z) =>
        // Open at its foot, inside the brim.
        Math.max(cloth.field(x, y, z), x > 100 ? -9 : FOOT - y),
      ),
      paint: (h) => night(h, 0.03),
      ink: m.nightPen,
      fold: 7,
      feel: 2.4,
    },
    {
      name: "brim",
      field: near(BRIM, 42, ring.field(hoop({ x: 22, y: 22 }, 9))),
      paint: (h) =>
        wool(h, 0.08 + 0.05 * Math.sin(Math.atan2(h.p.z, h.p.x - BRIM.x) * 18)),
      ink: m.nightPen,
    },
    ...SEWN[way].flatMap(([x, y, r], i) =>
      ([1, -1] as const).map((side): Part => {
        const at = clothAt(cloth.field, x, y, side);
        return {
          name: `sewn${i}${side}`,
          field: near(
            at,
            r + 2,
            posed(at, { roll: i * 0.4 }).field(star(r, 3)),
          ),
          paint: (h) => gold(h, 0.1),
          ink: m.goldPen,
          shadeless: true,
        };
      }),
    ),
  ];
}
const BOB = 12.5;
/** Its wool bob, from the cloth's tip it hangs under. */
export const bob = (m: Stuff): Part => ({
  name: "bob",
  field: ball(vec(0, -BOB + 1, 0), vec(BOB, BOB, BOB)),
  paint: (h) =>
    finishes(m).wool(
      h,
      0.08 + 0.06 * Math.sin(h.p.x * 1.1 + h.p.y * 0.8) * Math.sin(h.p.z * 1.1),
    ),
  ink: m.nightPen,
});
