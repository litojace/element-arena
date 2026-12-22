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
