/**
 * The one fang a champion has in the game, in a mouth of speech. It grows from
 * the upper lip, or from the edge of a row of teeth, and lies over all that is
 * below: a mouth hardly open has it over the lower lip, as a closed one has.
 */
import type { MouthForm } from "./lip-shapes";
import { lipAt, type mouthEdge } from "./mouth-edge";

/** Half its root and its length, in art units. */
const FANG = { half: 1.8, long: 3.9 } as const;
/** A mouth narrower than this, to each side, has a smaller one, but never
 *  smaller than this. */
const ROOMY = 6.2,
  SMALLEST = 0.84;
/** Where it leaves lips that are together: under their line. */
const UNDER_LIPS = 0.8;
/** From here on a fanged mouth shows a row of teeth, whole at the second. */
const ROW = { from: 0.3, whole: 0.72 } as const;

/** How much of a fanged mouth's opening its row of teeth fills, from the top:
 *  none in an open mouth, where the fang is the tooth to be seen. */
export const rowBesideFang = (teeth: number) =>
  Math.min(1, Math.max(0, (teeth - ROW.from) / (ROW.whole - ROW.from)));

/** Its two roots and its point, `x` across a mouth; without an `edge` the lips
 *  are together. */
export function fangIn(
  m: MouthForm,
  x: number,
  edge?: ReturnType<typeof mouthEdge>,
) {
  const large = Math.min(1, Math.max(SMALLEST, m.wide / ROOMY)),
    rootAt = (x: number) => {
      if (!edge) return UNDER_LIPS;
      const row = edge.top + m.open * rowBesideFang(m.teeth);
      return Math.min(
        lipAt(edge.lower, x),
        Math.max(lipAt(edge.upper, x), row),
      );
    },
    [left, right] = [x - FANG.half * large, x + FANG.half * large];
  return {
    left: [left, rootAt(left)],
    point: [x, rootAt(x) + FANG.long * large],
    right: [right, rootAt(right)],
  } as const;
}
