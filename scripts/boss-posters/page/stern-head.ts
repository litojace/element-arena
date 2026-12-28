// Cragmuff's stern head for the poster, as solids: broader and shorter than the
// one he fights with, full cheeks past the jaw, a pale round muzzle, and a
// fringe of swept locks. The one the owner picks goes into his rig.
import { rgb } from "../../../apps/client/src/boss-redesign/kit/color";
import { vec } from "../../../apps/client/src/boss-redesign/kit/view";
import type { Placed } from "../../../apps/client/src/boss-redesign/kit/on-skin";
import { HEAD_VIEWS } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/measures";
import { RAID } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/palette";
import { outOf } from "../../../apps/client/src/boss-redesign/sculpt/field";
import {
  blend,
  fur,
  plain,
  smooth,
} from "../../../apps/client/src/boss-redesign/sculpt/materials";
import type { Part } from "../../../apps/client/src/boss-redesign/sculpt/scene";
import {
  ball,
  curve,
  flow,
  limb,
  tube,
} from "../../../apps/client/src/boss-redesign/sculpt/shapes";

const PEN = rgb(RAID.line);
const MUZZLE = vec(0, -19, 34);
const cheek = (side: number) => ball(vec(29 * side, -21, 14), vec(25, 21, 25));
const SKIN = flow([
  [ball(vec(0, 0, 0), vec(50, 40, 38)), 0.1],
  [ball(vec(0, -14, 13), vec(44, 28, 33)), 12],
  [cheek(1), 9],
  [cheek(-1), 9],
  [ball(MUZZLE, vec(19, 14, 13)), 6],
  [limb(vec(-27, 17, 28), vec(27, 17, 28), 8.5, 8.5), 12],
]);

export function sternSkull(): Part {
  const skin = fur(RAID.face, () => vec(0, -0.9, 0.44), 0.05),
    pale = plain({ ramp: RAID.face.slice(1) });
  return {
    name: "skull",
    field: SKIN,
    paint: (h) => {
      const off = Math.hypot(
        (h.p.x - MUZZLE.x) / 20,
        (h.p.y - MUZZLE.y) / 14.5,
      );
      return blend(
        skin(h, 0.04),
        pale(h, 0.34),
        smooth(1.12, 0.86, off) * smooth(20, 34, h.p.z) * 0.95,
      );
    },
    ink: PEN,
  };
}

/** Where a place on his face (x its left, y up) shows in a view. */
export function onStern(view: number, x: number, y: number): Placed {
  let z = 70;
  while (z > 8 && SKIN(x, y, z) > 0.05) z -= Math.max(0.1, SKIN(x, y, z) * 0.6);
  const V = HEAD_VIEWS[view],
    p = vec(x, y, z),
    n = outOf(SKIN, x, y, z, 1),
    at = V.at(p),
    l = Math.hypot(n.x, n.z) || 1,
    across = V.turn(vec(n.z / l, 0, -n.x / l));
  return {
    x: at.x,
    y: at.y,
    facing: V.turn(n).z,
    wide: Math.hypot(across.x, across.y),
    tilt: Math.atan2(-across.y, across.x),
  };
}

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
/** The fringe, from the head's middle. */
export const fringe = (): Part[] =>
  LOCKS.map((beads, i) => {
    const lock = tube(
        curve(
          beads.map(([x, y, z, r]) => ({ x, y, z, r })),
          12,
        ),
      ),
      own = plain({ ramp: RAID.cream });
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
      ink: PEN,
      fold: 5,
    };
  });
