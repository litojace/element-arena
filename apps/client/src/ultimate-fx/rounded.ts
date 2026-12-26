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
 * Marks in `keep` the points of `line` it can't do without between `from`
 * and `to`: the furthest from the straight way, if it is further than
 * `most`, and so on either side of it (Douglas-Peucker).
 */
function markNeeded(
  line: Pt[],
  from: number,
  to: number,
  most: number,
  keep: Uint8Array,
) {
  // Its last point is its first again.
  const n = line.length,
    a = line[from],
    b = line[to % n],
    dx = b.x - a.x,
    dy = b.y - a.y,
    long = Math.sqrt(dx * dx + dy * dy);
  let far = 0,
    furthest = most;
  for (let i = from + 1; i < to; i++) {
    const px = line[i].x - a.x,
      py = line[i].y - a.y,
      off = long
        ? Math.abs(px * dy - py * dx) / long
        : Math.sqrt(px * px + py * py);
    if (off > furthest) [furthest, far] = [off, i];
  }
  if (!far) return;
  keep[far] = 1;
  markNeeded(line, from, far, most, keep);
  markNeeded(line, far, to, most, keep);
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

/** The same for an open line, which keeps both its ends. */
export function thinnedLine(line: Pt[], most: number): Pt[] {
  if (line.length < 3) return line;
  const keep = new Uint8Array(line.length);
  keep[0] = keep[line.length - 1] = 1;
  markNeeded(line, 0, line.length - 1, most, keep);
  return line.filter((_, i) => keep[i]);
}
