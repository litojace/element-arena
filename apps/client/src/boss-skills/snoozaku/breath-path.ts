// The way its breath goes, for the Zs and notes it sends out: from the side of
// its mouth, low under the eye, out past its cheek, and only then up, outside
// its horn. Nothing it breathes out ever lies over an eye or its net.
import { mix, smooth } from "../kit/motion";

export interface Breath {
  /** How far out from its mouth, over its mouth, and how big (a share of its full size). */
  out: number;
  up: number;
  size: number;
}
/** Past its cheek, whichever way it looks (px from its mouth). */
const CLEAR = 104;
/** Still under its eye, it is this small, and this far below its lips (px). */
const SMALL = 0.15,
  BELOW = 11;
/** The share of its life it takes to get clear of the cheek. */
export const UNDER_THE_EYE = 0.34;

/** Where one is, `u` of its life in (0 to 1); `far` more out and `high` up by its end (px). */
export function breathAt(u: number, far: number, high: number): Breath {
  const clear = smooth(u / UNDER_THE_EYE),
    rises = Math.max(0, (u - UNDER_THE_EYE) / (1 - UNDER_THE_EYE));
  return {
    out: CLEAR * clear + far * rises,
    up: -BELOW * (1 - rises) + high * rises,
    size: mix(SMALL, 1, smooth(rises * 1.5)),
  };
}
