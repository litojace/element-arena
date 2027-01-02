import type { Ctx } from "./kit";

export type Pt = [x: number, y: number];

/** The middle joint of a two-bone limb from `a` to `b`, bent to the side
 *  `bend` says (1: to the left of the way from a to b). */
export function joint(a: Pt, b: Pt, l1: number, l2: number, bend: number): Pt {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    d = Math.max(0.01, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01)),
    along = Math.max(-l1, Math.min(l1, (l1 * l1 - l2 * l2 + d * d) / (2 * d))),
    off = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * bend,
    ux = dx / (Math.hypot(dx, dy) || 1),
    uy = dy / (Math.hypot(dx, dy) || 1);
  return [a[0] + ux * along + uy * off, a[1] + uy * along - ux * off];
}

/** Trace a limb along its joints, as wide at each as `r` says (half). */
export function traceLimb(g: Ctx, pts: Pt[], r: number[]) {
  const n = pts.length,
    side = (s: number): Pt[] =>
      pts.map(([x, y], i) => {
        const a = pts[Math.max(0, i - 1)],
          b = pts[Math.min(n - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [
          x + ((b[1] - a[1]) / l) * r[i] * s,
          y - ((b[0] - a[0]) / l) * r[i] * s,
        ];
      });
  const run = (p: Pt[]) => {
    for (let i = 1; i < n - 1; i++)
      g.quadraticCurveTo(
        p[i][0],
        p[i][1],
        (p[i][0] + p[i + 1][0]) / 2,
        (p[i][1] + p[i + 1][1]) / 2,
      );
    g.lineTo(p[n - 1][0], p[n - 1][1]);
  };
  const left = side(1),
    right = side(-1).reverse();
  g.beginPath();
  g.moveTo(left[0][0], left[0][1]);
  run(left);
  g.lineTo(right[0][0], right[0][1]);
  run(right);
}

/** A baked part `long` units tall, laid from `a` and stretched to `b`. Going
 *  up, its +x side is to the front. */
export function reachTo(g: Ctx, a: Pt, b: Pt, long: number, draw: () => void) {
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2);
  g.scale(-1, Math.hypot(b[0] - a[0], b[1] - a[1]) / long);
  draw();
  g.restore();
}
