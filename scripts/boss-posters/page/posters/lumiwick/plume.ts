// The volcano erupting: its smoke, as strings of beads the scene swells into
// soft cloud, over the crater and blown aside.
import type { Vec } from "../../poster";

type Lock = [x: number, y: number, z: number, r: number][];
/** Over the crater's middle, in hundredths of the plume: x, y, z, how thick. */
const LOCKS: Lock[] = [
  [
    [8, 24, 26, 30],
    [18, 70, 28, 36],
    [44, 122, 28, 44],
    [96, 168, 26, 52],
    [168, 200, 24, 56],
    [250, 222, 22, 50],
  ],
  [
    [36, 40, 34, 26],
    [78, 82, 34, 34],
    [140, 120, 32, 40],
    [214, 146, 30, 36],
  ],
  [
    [-16, 60, 36, 24],
    [-14, 112, 36, 32],
    [14, 168, 34, 40],
    [66, 214, 32, 42],
  ],
];
/** Beads along a lock, so it bends smoothly. */
const BETWEEN = 3;
/** The scene's shader reads this many (uBeads): a thickness of 0 ends a lock. */
export const BEADS = 64;

const smoothly = (a: number, b: number, c: number, d: number, k: number) =>
  0.5 *
  (2 * b +
    (c - a) * k +
    (2 * a - 5 * b + 4 * c - d) * k * k +
    (3 * b - a - 3 * c + d) * k * k * k);
function beadsOf(lock: Lock) {
  const at = (i: number) => lock[Math.min(lock.length - 1, Math.max(0, i))],
    out: number[][] = [];
  for (let i = 0; i < lock.length - 1; i++)
    for (let n = 0; n < BETWEEN; n++)
      out.push(
        [0, 1, 2, 3].map((axis) =>
          smoothly(
            at(i - 1)[axis],
            at(i)[axis],
            at(i + 1)[axis],
            at(i + 2)[axis],
            n / BETWEEN,
          ),
        ),
      );
  return [...out, [...at(lock.length - 1)]];
}
/** `way`: 1 blown to the right, -1 to the left. The plume over a crater at `foot`, `size` for a lantern's hundred. */
export function plumeBeads([x, y, z]: Vec, size: number, way: 1 | -1 = 1) {
  const k = size / 100,
    all = LOCKS.flatMap((lock) => [
      ...beadsOf(lock).map(([bx, by, bz, r]) => [
        x + way * bx * k,
        y + by * k,
        z + bz * k,
        r * k,
      ]),
      [0, 0, 0, 0],
    ]);
  if (all.length > BEADS)
    throw Error(`plumeBeads: ${all.length} beads, the scene reads ${BEADS}`);
  return [
    ...all,
    ...Array.from({ length: BEADS - all.length }, () => [0, 0, 0, 0]),
  ];
}
