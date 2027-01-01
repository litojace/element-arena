/** A painting's corners as the graphics chip gets them, cut to what is about the
 *  picture. The bench runs on past the lens: its corners there would land
 *  hundreds of thousands of pixels off, and the chip rounds the slope of a line
 *  that long, so that its other end, in the picture, trembled as the lens
 *  moved. */

/** x, y, z, w of the chip, then whatever goes along with a corner. */
export type Corner = readonly number[];
/** So many pictures out, each way, nothing is cut that needn't be. */
const ROUND_IT = 3;

/** How far inside each side a corner is: under 0 it is out. */
const SIDES: readonly ((corner: Corner) => number)[] = [
  // (First what is behind the lens, or too near it.)
  ([, , z, w]) => z + w,
  ([x, , , w]) => ROUND_IT * w - x,
  ([x, , , w]) => ROUND_IT * w + x,
  ([, y, , w]) => ROUND_IT * w - y,
  ([, y, , w]) => ROUND_IT * w + y,
];
const between = (a: Corner, b: Corner, k: number) =>
  a.map((v, i) => v + (b[i] - v) * k);

/** The corners in their round; none for one that is wholly out. */
export function cutToPicture(round: readonly Corner[]): readonly Corner[] {
  if (round.every((it) => SIDES.every((inside) => inside(it) >= 0)))
    return round;
  return SIDES.reduce<readonly Corner[]>(
    (corners, inside) =>
      corners.flatMap((it, i) => {
        const before = corners.at(i - 1)!,
          [was, is] = [inside(before), inside(it)],
          crosses =
            was >= 0 !== is >= 0 ? [between(before, it, was / (was - is))] : [];
        return is >= 0 ? [...crosses, it] : crosses;
      }),
    round,
  );
}
