/** Where a picture shows the rain's rings: they are the floor's (the owner, 30
 *  Dec), so never inside the outline of what stands on it. */
export interface RingsSeen {
  /** Pixels of them over somebody or something: none. */
  over: number;
  /** Pixels of them on the open floor. */
  onFloor: number;
}
/** Nothing at all shows through; the soft rim of a line lets some. */
const SOLID = 255;
/** From three pictures of one size: with the rings, without them, and all that
 *  stands there alone. */
export function ringsIn(
  whole: Uint8ClampedArray,
  without: Uint8ClampedArray,
  standing: Uint8ClampedArray,
): RingsSeen {
  const seen: RingsSeen = { over: 0, onFloor: 0 };
  for (let i = 0; i < whole.length; i += 4) {
    if ([0, 1, 2].every((k) => whole[i + k] === without[i + k])) continue;
    if (standing[i + 3] >= SOLID) seen.over++;
    else seen.onFloor++;
  }
  return seen;
}
