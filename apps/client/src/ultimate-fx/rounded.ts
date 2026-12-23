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

/** How far `p` is from the line through `a` and `b`. */
function offLine(p: Pt, a: Pt, b: Pt) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    long = Math.hypot(dx, dy);
  if (long === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  return Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / long;
}

/**
 * A closed outline without the points it can do without: none left out is
 * more than `most` from the line that takes its place. A small shape rounded
 * off has many of them, and each is one more triangle.
 */
export function thinned(pts: Pt[], most: number): Pt[] {
  const kept = [pts[0]];
  let from = 0;
  for (let to = 2; to <= pts.length; to++) {
    const end = pts[to % pts.length],
      skipped = pts.slice(from + 1, to);
    if (skipped.every((p) => offLine(p, pts[from], end) <= most)) continue;
    from = to - 1;
    kept.push(pts[from]);
  }
  return kept.length < 3 ? pts : kept;
}
