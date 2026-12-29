/** The edge of an open mouth of speech, in art units about (0, 0): its two
 *  lips as curves, and how high each is at a place across the mouth. */
import type { MouthForm } from "./lip-shapes";

type Point = readonly [x: number, y: number];
/** A curve from a point to the next, as a canvas draws it. */
export type Curve = readonly [Point, Point, Point, Point];

/** How a circle's arc is written as a curve. */
const ARC = 0.5523;

/** Both lips from the left corner to the right, and how far the mouth goes up
 *  and down. */
export function mouthEdge({ wide, open, round, corners }: MouthForm) {
  const top = -open * (0.1 + 0.22 * round),
    bottom = top + open,
    corner = open * 0.18 * round - corners,
    /** A point `u` across, `v` of the way from the corners to `y`. */
    at = (u: number, y: number, v = 1): Point => [
      wide * u,
      corner + (y - corner) * v,
    ],
    // A bowl's upper edge leaves its corner flat; a ring's goes straight up.
    lean = 1 - (1 - round) * 0.34,
    low = ARC * (0.62 + 0.38 * round),
    /** A lip to `y`, that leaves the corners `out` across, `v` of the way. */
    lip = (y: number, out: number, v: number): readonly [Curve, Curve] => [
      [at(-1, corner), at(-out, y, v), at(-ARC, y), at(0, y)],
      [at(0, y), at(ARC, y), at(out, y, v), at(1, corner)],
    ];
  return {
    ...{ top, bottom },
    upper: lip(top, lean, ARC * round),
    lower: lip(bottom, 1, low),
  };
}

/** How high a lip is at `x`: at its corners, for a place outside them. */
export function lipAt(lip: readonly Curve[], x: number) {
  const curve = lip.find(([, , , end]) => x <= end[0]) ?? lip[lip.length - 1],
    along = (axis: 0 | 1, k: number) => {
      const [a, b, c, d] = curve.map((point) => point[axis]),
        rest = 1 - k;
      return (
        a * rest ** 3 +
        3 * b * rest ** 2 * k +
        3 * c * rest * k ** 2 +
        d * k ** 3
      );
    };
  let [from, to] = [0, 1];
  for (let step = 0; step < 24; step++) {
    const middle = (from + to) / 2;
    if (along(0, middle) < x) from = middle;
    else to = middle;
  }
  return along(1, (from + to) / 2);
}
