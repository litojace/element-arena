// The big bubble the crab king blows over its castle before it goes under, so
// the sand stays dry: a clear dome, the flag in it. When it comes, how big it
// stands, and when it bursts.
import type { LotlCue } from "../../boss-tidelotl";
import { clamp, lerp, smooth } from "../kit/color";
import { vec, type View } from "../kit/view";

/** Round what, half how wide, tall and deep it is, and how far below its middle
 *  it closes on the castle's foot (the crab's units). */
export const DOME = { at: vec(0, 128, -30), x: 126, y: 150, z: 88, foot: 90 };
/** Half its width from a view: it is round, not a coin. */
export const domeWide = ({ yaw }: View) =>
  Math.hypot(DOME.x * Math.cos(yaw), DOME.z * Math.sin(yaw));

/** It is blown and patted before the king starts to sink (s). */
export const BLOWN = 0.35;
/** Up again it stands until the splash it came up in has fallen, or nobody
 *  would see it burst; it is gone this much later (s). */
export const BURSTS = 0.9;
const BURST = 0.16;
/** What it throws off takes this long to fall (s). */
const FALLS = 0.6;
/** Out on the sand the castle dries and cracks from here to here (s). */
const DRIES = [BURSTS + 0.1, BURSTS + 0.6] as const;

export interface Dome {
  /** Of its full size. */
  size: number;
  alpha: number;
  /** How far down the claw that pats it is, 0 to 1. */
  patted: number;
  /** How far its drops have fallen once it burst, 0 to 1. */
  burst: number;
}
const NONE: Dome = { size: 1, alpha: 0, patted: 0, burst: 0 };

export function domeOf({ underAge, upAge = Infinity, ...c }: LotlCue): Dome {
  if (c.dead) return NONE;
  if (underAge !== undefined) {
    const u = clamp(underAge / BLOWN);
    return {
      ...NONE,
      // Reduce motion has it stand there whole as it fades in.
      size: c.reduced ? 1 : lerp(0.55, 1, smooth(0, 0.7, u)),
      alpha: smooth(0, 0.4, u),
      patted: c.reduced ? 0 : smooth(0.4, 0.7, u) * (1 - smooth(0.75, 1, u)),
    };
  }
  const bursting = clamp((upAge - BURSTS) / BURST);
  return {
    ...NONE,
    size: c.reduced ? 1 : 1 + 0.07 * bursting,
    alpha: 1 - smooth(0, 1, bursting),
    burst: c.reduced ? 0 : clamp((upAge - BURSTS) / FALLS),
  };
}
/** How dry its castle is out on the sand, 0 to 1. */
export const driedAt = ({ upAge = Infinity }: LotlCue) =>
  smooth(...DRIES, upAge);
