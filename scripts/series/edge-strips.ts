/** Finds where a picture stops before its frame does: a strip along an edge
 *  of the one flat dark that lies under every place's painting, with a
 *  straight end. A board or a rug at the edge has its grain and its light. */

/** Gray pixels, seen from one side of the frame: `depth` lines of `length`,
 *  the outermost first. */
export interface Band {
  gray: Uint8Array;
  length: number;
  depth: number;
}
/** Where nothing is painted it is this dark or darker, of 255: "#1a1714" in
 *  the woods, less in the treehouse (places/), and less still at night. */
const DARKEST = 28;
/** As far as the strip's own grays may be apart. */
const FLAT = 1;
/** What comes after it is at least this much lighter: a gap between two
 *  ceiling boards at night is dark too, but the boards are nearly so. */
const STEP = 14;
/** The share of the edge that ends at the same depth, at the least. */
const SHARE = 0.4;

/** How many lines deep that strip is, 0 for none. */
export function stripAt({ gray, length, depth }: Band): number {
  const edge = gray.subarray(0, length),
    count = new Uint32Array(256);
  for (const v of edge) count[v]++;
  const flat = count.indexOf(Math.max(...count));
  if (flat > DARKEST) return 0;
  // Where the picture starts, seen from each spot along the edge.
  const starts = new Uint32Array(depth);
  for (let x = 0; x < length; x++) {
    if (Math.abs(edge[x] - flat) > FLAT) continue;
    for (let y = 1; y < depth; y++) {
      const off = Math.abs(gray[y * length + x] - flat);
      if (off <= FLAT) continue;
      // It may take a line more to get there: the video blurs it.
      const next = y + 1 < depth ? gray[(y + 1) * length + x] : flat;
      if (Math.max(off, Math.abs(next - flat)) >= STEP) starts[y]++;
      break;
    }
  }
  for (let y = 1; y < depth; y++)
    if (starts[y - 1] + starts[y] >= length * SHARE) return y;
  return 0;
}
/** How far in from an edge it looks, in pixels. */
const DEEP = 64;
export const SIDES = ["top", "bottom", "left", "right"] as const;
export type Side = (typeof SIDES)[number];
export interface Size {
  width: number;
  height: number;
}
/** What lies along that side, the outermost line first. */
export function bandOf(
  frame: Uint8Array,
  side: Side,
  { width, height }: Size,
): Band {
  const flat = side === "top" || side === "bottom",
    length = flat ? width : height,
    gray = new Uint8Array(length * DEEP);
  // The outermost spot of the first line, and the ways along and in.
  const start =
    side === "bottom" ? (height - 1) * width : side === "right" ? width - 1 : 0;
  const along = flat ? 1 : width,
    inward = { top: width, bottom: -width, left: 1, right: -1 }[side];
  for (let deep = 0; deep < DEEP; deep++)
    for (let i = 0; i < length; i++)
      gray[deep * length + i] = frame[start + i * along + deep * inward];
  return { gray, length, depth: DEEP };
}
