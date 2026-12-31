// Something small that leaves a boss's body over and over: a puff of steam,
// an ember, a bead of ink. It fades in, drifts off and fades out; where it is
// follows from the clock alone.
import { clamp, lerp, smooth } from "./color";
import type { Pt } from "./view";

export interface Riser {
  key: string;
  piece: string;
  /** Where it leaves the part it comes from, in that part's own units. */
  from: Pt;
  /** How far it drifts on screen (y down; x mirrors with the boss). */
  drift: Pt;
  /** Its size as it leaves and as it goes. */
  size: [number, number];
  /** Its alpha at its strongest. */
  strong: number;
  /** Seconds from one to the next, and how many of those it is out for. */
  every: number;
  lasts: number;
  /** How far into its round it starts (0..1), so they don't all go at once. */
  late: number;
  /** Light: drawn in the additive layer. */
  glow?: boolean;
}

/** Which round a riser is in, so each can look a little different. */
export const roundOf = (r: Riser, clock: number) =>
  Math.floor(clock / r.every + r.late);
/** Where a riser is in its round at a moment, or null between two. */
export function risen(r: Riser, clock: number) {
  const u = (((clock / r.every + r.late) % 1) * r.every) / r.lasts;
  if (u >= 1) return null;
  // Quick off the body, then slowing in the air.
  const gone = 1 - (1 - u) ** 2;
  return {
    x: r.drift.x * gone,
    y: r.drift.y * gone,
    size: lerp(r.size[0], r.size[1], gone),
    alpha: r.strong * clamp(smooth(0, 0.22, u) * (1 - smooth(0.45, 1, u))),
  };
}
