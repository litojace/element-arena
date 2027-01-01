import type { Knot } from "./kit";

/** A shape as wide to the left as to the right, from its right half: from
 *  the top of the middle line round to its bottom. */
export function mirrored(half: Knot[]): Knot[] {
  const back = half
    .slice(1, -1)
    .reverse()
    .map(([x, y], i): Knot => {
      // A stretch's fur belongs to the knot it starts at.
      const from = half[half.length - 3 - i];
      return [-x, y, from?.[2], from?.[3]];
    });
  return [...half, ...back];
}
