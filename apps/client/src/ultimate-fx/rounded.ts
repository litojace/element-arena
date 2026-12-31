import { markNeeded } from "../battle/thin-line";
import type { Pt } from "./solids";

/** A closed outline with its corners rounded off (Chaikin's corner cutting). */
export function rounded(pts: Pt[], passes = 2): Pt[] {
  let out = pts;
  for (let n = 0; n < passes; n++)
    out = out.flatMap((p, i) => {
      const q = out[(i + 1) % out.length];
      return [
        { x: p.x * 0.75 + q.x * 0.25, y: p.y * 0.75 + q.y * 0.25 },
        { x: p.x * 0.25 + q.x * 0.75, y: p.y * 0.25 + q.y * 0.75 },
      ];
    });
  return out;
}

/**
 * A closed outline without the points it can do without: none left out is
 * more than `most` from the line that takes its place. A small shape rounded
 * off has many of them, and each is one more triangle.
 */
export function thinned(pts: Pt[], most: number): Pt[] {
  const keep = new Uint8Array(pts.length);
  keep[0] = 1;
  markNeeded(pts, 0, pts.length, most, keep);
  const kept = pts.filter((_, i) => keep[i]);
  return kept.length < 3 ? pts : kept;
}
