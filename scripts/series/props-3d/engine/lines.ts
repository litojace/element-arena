/** Where the pen goes: round the whole thing, and thinner where one of its
 *  bodies ends before another or before a farther part of itself. */
import { distanceTo } from "./distance";
import type { SeenThing } from "./raster";

/** A step back of so many cm more than its own slope says is an edge. */
const STEP = 0.9,
  TOUCH = 0.2;
export function linesOf(
  { wide, tall, fine, piece, near, looks }: SeenThing,
  bodyOf: readonly string[],
  fluffy: readonly boolean[] = [],
  /** Which have a pen of their own. */
  penned: readonly boolean[] = [],
) {
  const count = wide * tall,
    [round, inside, behind] = Array.from(
      { length: 3 },
      () => new Uint8Array(count),
    ),
    slope = (n: number) => {
      const z = Math.max(0.08, Math.abs(looks[3 * n + 2]));
      return Math.sqrt(1 - Math.min(1, z * z)) / z / fine;
    };
  /** The piece whose own edge a line is. */
  const [whose, edgeOf] = [new Int16Array(count), new Int16Array(count)];
  const compare = (n: number, m: number) => {
    const [a, b] = [piece[n], piece[m]];
    if (a < 0 && b < 0) return;
    if (a < 0 || b < 0) {
      round[n] = round[m] = 1;
      edgeOf[n] = edgeOf[m] = Math.max(a, b);
    } else if (
      bodyOf[a] !== bodyOf[b] ||
      (!(fluffy[a] && fluffy[b]) &&
        Math.abs(near[n] - near[m]) > STEP + 2 * Math.max(slope(n), slope(m)))
    ) {
      inside[n] = inside[m] = 1;
      const apart =
          Math.abs(near[n] - near[m]) - 2 * Math.max(slope(n), slope(m)),
        nearer = near[n] < near[m] ? b : a;
      // (Of two that only touch there neither is before the other: the line is
      // that one's which has a pen of its own.)
      whose[n] = whose[m] =
        apart > TOUCH || penned[a] === penned[b] ? nearer : penned[a] ? a : b;
      if (bodyOf[a] !== bodyOf[b] && apart > TOUCH)
        behind[near[n] < near[m] ? n : m] = 1;
    }
  };
  for (let j = 0; j < tall; j++)
    for (let i = 0; i < wide; i++) {
      const n = j * wide + i;
      if (i + 1 < wide) compare(n, n + 1);
      if (j + 1 < tall) compare(n, n + wide);
    }
  const under = distanceTo(behind, wide, tall),
    within = distanceTo(inside, wide, tall),
    about = distanceTo(round, wide, tall),
    pieceAt = (from: Int32Array, of: Int16Array) =>
      from.map((n) => (n < 0 ? -1 : of[n]));
  return {
    round: about.far,
    inside: within.far,
    /** The piece whose edge the line within, or round it, is; or -1. */
    insideOf: pieceAt(within.from, whose),
    roundOf: pieceAt(about.from, edgeOf),
    /** From where something nearer ends before this same body. */
    under: under.far.map((far, n) => {
      const at = under.from[n];
      return at >= 0 && bodyOf[piece[at]] === bodyOf[piece[n]] ? far : Infinity;
    }),
  };
}
