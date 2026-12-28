// The chubby little plug a cord ends in: a brass ring, a rubber boot and two
// brass prongs, as large as asked (1: a foot to stand on).
import { lerp, smooth } from "../../kit/color";
import type { Pre } from "../../twins/shape";
import { rounded } from "../field";
import { metal, type Lit } from "../light";
import type { Hit } from "../march";
import { BRASS } from "../palette";
import type { Beside } from "./along";
import { moldedAt } from "./fittings";

/** From its end: where its boot starts, and the ring round its ankle. */
const BOOT = 20,
  RING = 5;
/** The boot's radius at its ankle and its toe. */
const ANKLE = 10.4,
  TOE = 14.8;
/** Its two prongs: how far off its middle, half as wide, and how far out. */
const PRONGS = { apart: 5.6, wide: 2.8, out: 8 };
/** Where the boot's face is, from its end. */
const FACE = 3;

/** A point by the end, in a plug's own size: `beyond` is below zero beside it. */
interface Near {
  left: number;
  side: number;
  beyond: number;
  z: number;
}
/** It swells to the toe, a finger groove molded round its heel. */
const bootAt = (left: number) =>
  lerp(ANKLE, TOE, smooth(BOOT, 9, left)) -
  1.1 * smooth(1.5, 0.3, Math.abs(left - 15.5));
/** A bead of brass. */
const ringAt = (left: number) =>
  8.8 + 2.4 * Math.sin(((left - BOOT) / RING) * Math.PI);
/** Two flat blades out of its face, their ends round. */
function prongs({ side, beyond, z }: Near) {
  const { apart, wide, out } = PRONGS,
    along = Math.abs(beyond - (out - FACE) / 2) - (out + FACE) / 2 + wide,
    across = Math.abs(Math.abs(side) - apart);
  return (
    Math.hypot(across, Math.max(along, 0), Math.max(Math.abs(z) - 2, 0)) - wide
  );
}
export function plugEnd(size: number) {
  const near = ({ left, side, past }: Beside, z: number): Near => ({
    left: left / size,
    side: side / size,
    beyond: (past > 0 ? past : -left) / size,
    z: z / size,
  });
  return {
    /** How much of the cord's end it takes. */
    long: (BOOT + RING) * size,
    has: ({ left }: Beside) => left < (BOOT + RING) * size,
    field(at: Beside, z: number) {
      const n = near(at, z),
        off = Math.hypot(n.side, z / size);
      if (n.left > BOOT) return (off - ringAt(n.left)) * 0.8 * size;
      const boot = rounded(off - bootAt(n.left), n.beyond + FACE, 9);
      return Math.min(boot * 0.8, prongs(n)) * size;
    },
    skin(at: Beside, hit: Hit, lit: Lit, pre: Pre) {
      const n = near(at, hit.p.z);
      if (n.left <= BOOT)
        return prongs(n) < 0.1 ? metal(BRASS, hit, lit) : moldedAt(pre, lit);
      // Dark where it sits against the cord and the rubber.
      const edge = Math.abs((n.left - BOOT) / RING - 0.5) * 2;
      return metal(BRASS, hit, {
        ...lit,
        light: lit.light * (1 - 0.7 * smooth(0.55, 1, edge)),
      });
    },
  };
}
