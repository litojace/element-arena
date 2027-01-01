/** How high a koi leaps out of the pond (world px). */
export const KOI_LEAP = 50;

/** Half a koi's height, side on, and the width of the bank's stones that
 *  lean over the water. */
const CLEAR = 14;

/**
 * Whether a koi at (x, y) can leap with water behind it all the way up: near
 * the far bank the top of its leap was drawn over the stones and the grass,
 * as if it had left the pond.
 */
export function koiCanLeap(
  pond: { x: number; y: number; rx: number; ry: number },
  x: number,
  y: number,
) {
  const dx = (x - pond.x) / (pond.rx - CLEAR),
    dy = (y - KOI_LEAP - pond.y) / (pond.ry - CLEAR);
  return dx * dx + dy * dy < 1;
}
