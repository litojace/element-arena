// The fringe over its brow: five swept locks, each a tube along its own curve,
// from the head's middle.
import { plain, smooth } from "../sculpt/materials";
import type { Part } from "../sculpt/scene";
import { curve, tube } from "../sculpt/shapes";
import type { Stuff } from "./palette";

type Bead = [x: number, y: number, z: number, r: number];
/** Each lock from its root to its tip, the furthest back first. */
const LOCKS: Bead[][] = [
  // Swept back over the crown's foot, left and right.
  [
    [-8, 50, 18, 11],
    [-24, 57, 20, 11],
    [-39, 54, 20, 8],
    [-49, 57, 18, 4],
    [-50, 64, 17, 1],
  ],
  [
    [2, 50, 18, 11],
    [18, 58, 22, 11.5],
    [34, 57, 22, 8.5],
    [45, 62, 18, 4.5],
    [44, 71, 16, 1],
  ],
  // Down over each temple, its tip turned up.
  [
    [-14, 51, 20, 10],
    [-28, 48, 25, 10],
    [-37, 39, 28, 7],
    [-37, 31, 31, 3.6],
    [-31, 32, 34, 1],
  ],
  [
    [10, 50, 22, 11],
    [27, 46, 28, 11.5],
    [38, 37, 27, 8.5],
    [44, 30, 24, 4.5],
    [50, 35, 20, 1],
  ],
  // The big one, falling between his brows and hooked.
  [
    [-20, 47, 28, 11],
    [-6, 50, 36, 14],
    [10, 42, 42, 13],
    [16, 29, 45, 8.5],
    [9, 20, 47, 4.4],
    [0, 22, 48, 1],
  ],
];
export const fringe = (m: Stuff): Part[] =>
  LOCKS.map((beads, i) => {
    const lock = tube(
        curve(
          beads.map(([x, y, z, r]) => ({ x, y, z, r })),
          12,
        ),
      ),
      own = plain({ ramp: m.cream });
    return {
      name: `lock${i}`,
      field: lock.field,
      // Strands along it, parted deeper here and there.
      paint: (h) => {
        const { way, across } = lock.place(h.p),
          strand = Math.sin(across * 9 + way * 5 + i),
          deep = Math.sin(across * 3.4 - way * 3 + i * 2);
        return own(
          h,
          0.06 - 0.17 * smooth(0.6, 1, strand) - 0.2 * smooth(0.82, 1, deep),
        );
      },
      ink: m.pen,
      fold: 5,
    };
  });
