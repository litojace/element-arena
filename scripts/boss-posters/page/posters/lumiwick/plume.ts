// The volcano's smoke, combed: Lumiwick's locks (lumiwick-hairdo/hair.ts, its
// hair from the ¾) as beads of smoke over the crater.
import type { Vec } from "../../poster";

type Lock = [x: number, y: number, z: number, r: number][];
/** Over the hole's middle, in hundredths of a lantern: x, y, z, how thick. */
const LOCKS: Lock[] = [
  [
    [2, 0, 2, 34],
    [6, 30, 8, 32],
    [2, 54, 12, 24],
  ],
  [
    [40, 0, -16, 32],
    [66, 48, -16, 28],
    [56, 92, -12, 18],
    [16, 126, -8, 4],
  ],
  [
    [50, 2, -6, 26],
    [82, 32, 0, 21],
    [94, 58, 4, 12],
    [82, 78, 4, 3],
  ],
  [
    [-26, 2, -6, 30],
    [-60, 26, -2, 24],
    [-104, 28, 2, 15],
    [-152, 52, 4, 4],
  ],
  [
    [30, 0, 8, 36],
    [46, 42, 14, 37],
    [10, 80, 20, 32],
    [-46, 86, 24, 24],
    [-100, 78, 26, 14],
    [-146, 104, 26, 4],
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
/** The plume over a crater at `foot`, `size` for a lantern's hundred. */
export function plumeBeads([x, y, z]: Vec, size: number) {
  const k = size / 100,
    all = LOCKS.flatMap((lock) => [
      ...beadsOf(lock).map(([bx, by, bz, r]) => [
        x + bx * k,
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
