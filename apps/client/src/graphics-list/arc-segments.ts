/** Most distance (screen pixels) between an arc's segments and the true curve. */
export const ARC_TOLERANCE = 0.25;
/**
 * Fewest and most segments for a whole circle (Phaser always used 100). Eight
 * are within the tolerance up to 3 pixels of radius: a spark, a drop's glint.
 */
export const ARC_MIN_SEGMENTS = 8;
export const ARC_MAX_SEGMENTS = 100;

/**
 * Segments for a whole circle of `radius` screen pixels: enough that no
 * point of the curve is more than ARC_TOLERANCE from its chord.
 */
export function arcSegments(radius: number) {
  if (!(radius > ARC_TOLERANCE * 2)) return ARC_MIN_SEGMENTS;
  const n = Math.ceil(Math.PI / Math.acos(1 - ARC_TOLERANCE / radius));
  return Math.max(ARC_MIN_SEGMENTS, Math.min(ARC_MAX_SEGMENTS, n));
}
