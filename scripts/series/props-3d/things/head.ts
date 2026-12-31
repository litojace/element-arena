/** A champion's head for what is worn on it, as the game draws all of them
 *  (champion-redesign/head-shape.ts), in the head's own units: 0 is the middle
 *  of the skull, up is up, its face looks at us. */
import { lathe, sheet, turned, type Spot } from "../engine/mesh";
import type { Look, Piece, Thing } from "../engine/thing";

/** Cm to a unit of a head's art: a champion's are 100 / 170 cm, and a head is
 *  drawn 1.17 times as large (art/creature-scale.ts, FACE). */
export const HEAD_UNIT = (100 / 170) * 1.17;
/** Half as wide as its head is at which height, from the crown down. */
const SKULL: readonly (readonly [y: number, half: number])[] = [
  ...([
    [42, 0],
    [41, 8],
    [38, 15.5],
    [32, 24],
    [24, 34],
  ] as const),
  ...([
    [16, 39.5],
    [8, 43],
    [0, 44],
    [-8, 43.6],
    [-16, 40.5],
  ] as const),
];
/** Between places of a line that goes down, as smooth as it is measured. */
export function smoothly(
  line: readonly (readonly [y: number, half: number])[],
  y: number,
) {
  const last = line.length - 1;
  if (y >= line[0][0]) return line[0][1];
  if (y <= line[last][0]) return line[last][1];
  const i = line.findIndex(([at]) => at <= y),
    [a, b] = [line[i - 1], line[i]],
    slope = (j: number) => {
      const [p, q] = [line[Math.max(0, j - 1)], line[Math.min(last, j + 1)]];
      return (q[1] - p[1]) / (q[0] - p[0]);
    },
    wide = b[0] - a[0],
    k = (y - a[0]) / wide,
    [kk, kkk] = [k * k, k * k * k];
  return (
    a[1] * (2 * kkk - 3 * kk + 1) +
    slope(i - 1) * wide * (kkk - 2 * kk + k) +
    b[1] * (3 * kk - 2 * kkk) +
    slope(i) * wide * (kkk - kk)
  );
}
export const skullAt = (y: number) => smoothly(SKULL, y);
/** A place so far round (radians from the middle of its face, to its left),
 *  so far from its upright. */
export const roundHead = (a: number, half: number, y: number): Spot => [
  half * Math.sin(a),
  y,
  half * Math.cos(a),
];
/** Which way the skull looks there: how far up, in degrees. */
export const skullLooksUp = (y: number) =>
  (Math.atan2(skullAt(y - 1) - skullAt(y + 1), 2) * 180) / Math.PI;
const UNSEEN: Look = { flat: "#000", shade: "#000" };
/** The skull itself, for a band round it: never seen, but it hides the band's
 *  far side. */
export const skull: Piece = {
  ...{ name: "skull", hides: true, look: UNSEEN },
  mesh: lathe([
    [0, -40],
    [30, -30],
    ...SKULL.toReversed().map(([y, half]) => [half, y] as const),
  ]),
};
/** What fills a hat from its edge down, so far round it: a head, as far as the
 *  hat can tell. It hides the hat's inside and its far edge. */
const inTheHat = (edge: (a: number) => Spot): Piece => ({
  ...{ name: "head in it", hides: true, look: UNSEEN },
  mesh: sheet(
    [0, -18].map((up) =>
      ringOf(96, (a) => {
        const [x, y, z] = edge(a),
          far = Math.hypot(x, z);
        return roundHead(a, far - 0.02, y + up);
      }),
    ),
    true,
  ),
});
/** So far over the skull, in degrees: `z` down over its left eye, `x` down over
 *  its brow. */
export interface Slid {
  z?: number;
  x?: number;
}
/** A hat on a head. */
export function worn(
  hat: Thing,
  edge: (a: number) => Spot,
  slid: Slid = {},
): Thing {
  const slide = turned(slid),
    { pieces, marks = [], grips = {}, weight } = hat;
  return {
    ...hat,
    pieces: [...pieces, inTheHat(edge)].map(
      ({ place = (spot: Spot) => spot, ...piece }): Piece => ({
        ...piece,
        place: (spot) => slide(place(spot)),
      }),
    ),
    marks: marks.map((mark) => ({ ...mark, line: mark.line.map(slide) })),
    grips: Object.fromEntries(
      Object.entries(grips).map(([name, spot]) => [name, slide(spot)]),
    ),
    ...(weight ? { weight: slide(weight) } : {}),
  };
}
/** A closed row round the head. */
export const ringOf = (count: number, place: (a: number) => Spot) =>
  Array.from({ length: count }, (_, i) => place((i / count) * 2 * Math.PI));
