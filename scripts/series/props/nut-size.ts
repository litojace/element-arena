/**
 * There is one size of chestnut: that of the ones in Pyranda's bag. A nut on
 * its own is another drawing than those (props/arms.ts, props/chestnuts.ts), so
 * this has the outlines of both, and says how large the one is drawn to be as
 * big as the others. Nothing else sizes a nut.
 */

/** A closed line of curves, all in capitals: `M`, then `C`s; and its pen. */
interface Outline {
  d: string;
  line: number;
}
/** One in the bag, about its middle; and the one on its own, over its foot. */
export const IN_BAG: Outline = {
    d: "M0 -8.6C4.6 -6.4 9 -2.6 8.6 2.6C7.6 7.8 -7.6 7.8 -8.6 2.6C-9 -2.6 -4.6 -6.4 0 -8.6Z",
    line: 1.8,
  },
  ON_ITS_OWN: Outline = {
    d: "M0 -13.6C4.4 -11.6 8.6 -7.6 8 -3.2C7 1 -7 1 -8 -3.2C-8.6 -7.6 -4.4 -11.6 0 -13.6Z",
    line: 1.5,
  };

/** How finely a curve is walked along. */
const STEPS = 60;
/** How wide and how high one is, with its line. */
export function sizeOfNut({ d, line }: Outline) {
  const numbers = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number),
    points = numbers.flatMap((x, i) => (i % 2 ? [] : [[x, numbers[i + 1]]])),
    walked: number[][] = [];
  for (let at = 0; at + 3 < points.length; at += 3)
    for (let step = 0; step <= STEPS; step++) {
      const u = step / STEPS,
        v = 1 - u,
        shares = [v ** 3, 3 * v * v * u, 3 * v * u * u, u ** 3];
      walked.push(
        [0, 1].map((axis) =>
          shares.reduce((sum, it, i) => sum + it * points[at + i][axis], 0),
        ),
      );
    }
  const [wide, high] = [0, 1].map((axis) => {
    const all = walked.map((it) => it[axis]);
    return Math.max(...all) - Math.min(...all) + line;
  });
  return { wide, high };
}
const inBag = sizeOfNut(IN_BAG),
  onItsOwn = sizeOfNut(ON_ITS_OWN);
const ALIKE = (inBag.wide / onItsOwn.wide + inBag.high / onItsOwn.high) / 2;

/** How large a nut on its own is drawn by a bag that is drawn at `bag`. */
export const nutScale = (bag: number) => bag * ALIKE;

/** How large props/arms.ts draws one that is told to be 1 big. */
export const NUT_SIZE = 1.2;
/** How far the middle of that drawing is over its foot, in its units. */
export const NUT_MIDDLE = 6.4;
