/** Where the pen goes: round the whole thing, and thinner where one of its
 *  bodies ends before another or before a farther part of itself. */
import { distanceTo } from "./distance";
import type { SeenThing } from "./raster";

/** A step back of so many cm more than its own slope says is an edge. */
const STEP = 0.9;
export function linesOf(
  { wide, tall, fine, piece, near, looks }: SeenThing,
  bodyOf: readonly string[],
) {
  const count = wide * tall,
    [round, inside] = [new Uint8Array(count), new Uint8Array(count)],
    slope = (n: number) => {
      const z = Math.max(0.08, Math.abs(looks[3 * n + 2]));
      return Math.sqrt(1 - Math.min(1, z * z)) / z / fine;
    };
  const compare = (n: number, m: number) => {
    const [a, b] = [piece[n], piece[m]];
    if (a < 0 && b < 0) return;
    if (a < 0 || b < 0) round[n] = round[m] = 1;
    else if (
      bodyOf[a] !== bodyOf[b] ||
      Math.abs(near[n] - near[m]) > STEP + 2 * Math.max(slope(n), slope(m))
    )
      inside[n] = inside[m] = 1;
  };
  for (let j = 0; j < tall; j++)
    for (let i = 0; i < wide; i++) {
      const n = j * wide + i;
      if (i + 1 < wide) compare(n, n + 1);
      if (j + 1 < tall) compare(n, n + wide);
    }
  return {
    round: distanceTo(round, wide, tall),
    inside: distanceTo(inside, wide, tall),
  };
}
