import type { Kit } from "../../types";

/**
 * The one light each club's costume carries, painted soft and still round its
 * ornament. Drawn under that ornament, so it never clouds the drawing; not a
 * glowing piece (glow.ts), which the rig would make breathe. `data-light` lets a
 * test find it.
 */
export const softLight = (
  k: Kit,
  [x, y, r]: readonly [x: number, y: number, r: number],
  color: string,
) =>
  `<circle data-light="1" cx="${x}" cy="${y}" r="${r}" stroke="none" fill="${k.radial(
    "softlight",
    [x, y, r],
    [
      [0, color, 0.95],
      [0.5, color, 0.6],
      [1, color, 0],
    ],
  )}"/>`;
