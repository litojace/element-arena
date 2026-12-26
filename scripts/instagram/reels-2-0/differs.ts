/**
 * Where two pictures of one frame differ, and whether that is only round the
 * fighters whose drawing was meant to change (same.ts).
 */

/** A circle of the picture left out, in pixels. */
export type Round = { x: number; y: number; r: number };

/** A colour this far apart (0 to 255) is another colour, not the film's grain. */
export const APART = 24;

/** The share of the picture outside `rounds` that differs, and that inside. */
export function differs(
  a: Uint8Array,
  b: Uint8Array,
  width: number,
  rounds: Round[],
) {
  if (a.length !== b.length || a.length % (3 * width))
    throw new Error(
      `differs: pictures of ${a.length} and ${b.length} bytes, ${width} px wide`,
    );
  const pixels = a.length / 3;
  let outside = 0,
    inside = 0;
  for (let p = 0; p < pixels; p++) {
    const i = 3 * p;
    const far = Math.max(
      Math.abs(a[i] - b[i]),
      Math.abs(a[i + 1] - b[i + 1]),
      Math.abs(a[i + 2] - b[i + 2]),
    );
    if (far <= APART) continue;
    const x = p % width,
      y = Math.floor(p / width);
    if (rounds.some((o) => (x - o.x) ** 2 + (y - o.y) ** 2 <= o.r ** 2))
      inside++;
    else outside++;
  }
  return { outside: outside / pixels, inside: inside / pixels };
}
