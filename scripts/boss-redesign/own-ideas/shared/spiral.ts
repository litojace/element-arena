// A snail's shell as a solid: one tube that winds up round an axis, every
// turn smaller than the one under it. It also says where on the shell a
// point lies, so a pattern can be laid along the turns.
import type { Vec } from "../../../../apps/client/src/boss-redesign/kit/view";
import type { Field } from "../../inkpurr-ideas/field";

export interface Winding {
  /** The foot of its axis, and how it leans (radians: to the right, back). */
  at: Vec;
  lean: number;
  back: number;
  /** The lowest turn: out to its tube's middle, the tube, how tall its cone is. */
  radius: number;
  tube: number;
  tall: number;
  /** Each turn's size, of the one before, and how many turns there are. */
  shrink: number;
  turns: number;
  /** The tube's height, of its thickness. */
  squash?: number;
}
export interface OnShell {
  /** Turns from its foot. */
  turn: number;
  /** Round the tube: 0 outward, a quarter turn up. */
  round: number;
  /** How big the shell is there, of the lowest turn. */
  size: number;
}
export function winding(w: Winding) {
  const { radius, tube, tall, shrink, turns, squash = 1 } = w,
    [cl, sl, cb, sb] = [
      Math.cos(w.lean),
      Math.sin(w.lean),
      Math.cos(w.back),
      Math.sin(w.back),
    ];
  const nearest = (x: number, y: number, z: number) => {
    // Into the shell's own space, its axis upright.
    const dx = x - w.at.x,
      dy = y - w.at.y,
      dz = z - w.at.z,
      ax = dx * cl - dy * sl,
      ly = dx * sl + dy * cl,
      ay = ly * cb - dz * sb,
      az = ly * sb + dz * cb,
      out = Math.hypot(ax, az),
      way = Math.atan2(ax, az) / (Math.PI * 2);
    let best = 1e9,
      on: OnShell = { turn: 0, round: 0, size: 1 };
    for (let k = 0; k <= turns; k++) {
      // The lowest turn begins behind it, so the front shows it whole.
      const turn = Math.min(turns, k + way),
        size = shrink ** turn,
        across = out - radius * size,
        up = (ay - tall * (1 - size)) / squash,
        d = Math.hypot(across, up) - tube * size;
      if (d < best) {
        best = d;
        on = { turn, round: Math.atan2(up, across), size };
      }
    }
    return { d: best * 0.8, on };
  };
  const field: Field = (x, y, z) => nearest(x, y, z).d;
  return {
    field,
    on: ({ x, y, z }: Vec) => nearest(x, y, z).on,
    /** Where the axis is, this far up the cone (1: its tip). */
    axis(up: number): Vec {
      const y = tall * up,
        ly = y * cb,
        z = -y * sb;
      return { x: w.at.x + ly * sl, y: w.at.y + ly * cl, z: w.at.z + z };
    },
  };
}
