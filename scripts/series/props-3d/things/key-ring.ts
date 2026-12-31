/** The three brass keys of episode 3 on their steel ring: about the ring's
 *  middle, by which they hang. */
import {
  along,
  at,
  block,
  moved,
  rod,
  turned,
  type Spot,
} from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";
import { STAFF_INK, STAFF_UNIT } from "./staff-badge";

const RING = 9,
  STEEL: Look = {
    ...{ flat: "#d5dcea", shade: "#8b94ad", light: "#ffffff" },
    ...{ shadeAt: 0, lightAt: 0.85, soft: 0.15 },
  },
  BRASS: Look = {
    ...{ flat: "#eeb544", shade: "#9a641a", light: "#ffe9a8" },
    ...{ shadeAt: 0.02, lightAt: 0.8, soft: 0.2 },
  };
const round = (half: number) =>
  Array.from({ length: 36 }, (_, i): Spot => {
    const a = (i / 36) * 2 * Math.PI;
    return [half * Math.sin(a), half * Math.cos(a), 0];
  });
const ring: Piece = {
  ...{ name: "ring", look: STEEL, thin: true },
  mesh: rod(round(RING), 1.3, { ring: true }),
};
interface OnRing {
  /** From straight down, clockwise as we see it. */
  turn: number;
  /** About its own length. */
  roll: number;
  /** So far before the ring's middle, one key beside the next. */
  near: number;
  /** Its teeth: how far down its shaft, and how far out. */
  teeth: readonly (readonly [down: number, out: number])[];
}
/** Its bow goes round the ring's wire, crosswise to it. */
function key({ turn, roll, near, teeth }: OnRing, i: number): Piece[] {
  const own = turned({ y: roll }),
    whole = turned({ z: turn }),
    place = (s: Spot) => whole(at(0, -RING - 4.6, near)(own(s))),
    parts = [
      rod(round(6.2), 1.6, { ring: true }),
      rod(
        along(8, (k): Spot => [0, -6.4 - 20.6 * k, 0]),
        1.7,
      ),
      // (A collar where the shaft starts.)
      moved(block(5.4, 2.4, 4.4), at(0, -8.6)),
      ...teeth.map(([down, out]) =>
        moved(block(Math.abs(out), 3, 2), at(out / 2, 13.6 - down)),
      ),
    ];
  return parts.map((mesh, j) => ({
    ...{ name: `key ${i}, ${j}`, body: `key ${i}` },
    ...{ mesh, place, look: BRASS, thin: true },
  }));
}
const TEETH = [
  [
    [37, 7],
    [31, 6],
  ],
  [
    [37, -7],
    [32, -6],
  ],
  [
    [38, 8],
    [32, 6],
  ],
] as const;
const ringWith = (
  turns: readonly (readonly [turn: number, roll: number, near: number])[],
): Thing => ({
  ...{ unit: STAFF_UNIT, ink: { color: STAFF_INK, wide: 3.2, inner: 2.2 } },
  pieces: [
    ring,
    ...turns.flatMap(([turn, roll, near], i) =>
      key({ turn, roll, near, teeth: TEETH[i] }, i),
    ),
  ],
  grips: { ring: [0, RING, 0], keys: [0, -36, 0] },
});
/** As drawn: jingling, spread out. */
export const keyRing = ringWith([
  [38, 16, -2.6],
  [-34, -16, 0],
  [2, 14, 2.6],
]);
/** Hanging still, or pulled taut one way. */
export const keyRingTaut = ringWith([
  [13, 8, -3.2],
  [-13, -8, 0],
  [0, 6, 3.2],
]);
