// Even randomness in space, for what a boss's skin is mottled with: a point
// always gets the same value, so a mark stays put from view to view.
import type { Vec } from "./view";

const hash = (x: number, y: number, z: number, salt = 0) => {
  let h =
    Math.imul(x, 0x27d4eb2f) ^
    Math.imul(y, 0x165667b1) ^
    Math.imul(z, 0x9e3779b1) ^
    Math.imul(salt + 1, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
const ease = (t: number) => t * t * (3 - 2 * t);

/** Smooth noise, 0..1, a new value about every unit. */
export function noise({ x, y, z }: Vec, salt = 0) {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)],
    [u, v, w] = [ease(x - i), ease(y - j), ease(z - k)];
  let sum = 0;
  for (let n = 0; n < 8; n++) {
    const [a, b, c] = [n & 1, (n >> 1) & 1, n >> 2];
    sum +=
      hash(i + a, j + b, k + c, salt) *
      (a ? u : 1 - u) *
      (b ? v : 1 - v) *
      (c ? w : 1 - w);
  }
  return sum;
}
/** Noise with finer noise on it, 0..1. */
export const rough = (p: Vec, salt = 0) =>
  (noise(p, salt) * 4 +
    noise({ x: p.x * 2.1, y: p.y * 2.1, z: p.z * 2.1 }, salt + 1) * 2 +
    noise({ x: p.x * 4.3, y: p.y * 4.3, z: p.z * 4.3 }, salt + 2)) /
  7;

export interface Cell {
  /** To the nearest seed, and how much farther the second one is. */
  near: number;
  gap: number;
  /** That seed's own number, 0..1. */
  id: number;
}
/** Space broken into cells round scattered seeds, about one a unit. */
export function cell({ x, y, z }: Vec, salt = 0): Cell {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  let first = 9,
    second = 9,
    id = 0;
  for (let a = i - 1; a <= i + 1; a++)
    for (let b = j - 1; b <= j + 1; b++)
      for (let c = k - 1; c <= k + 1; c++) {
        const d = Math.hypot(
          a + hash(a, b, c, salt) - x,
          b + hash(a, b, c, salt + 1) - y,
          c + hash(a, b, c, salt + 2) - z,
        );
        if (d < first) {
          second = first;
          first = d;
          id = hash(a, b, c, salt + 3);
        } else if (d < second) second = d;
      }
  return { near: first, gap: second - first, id };
}
