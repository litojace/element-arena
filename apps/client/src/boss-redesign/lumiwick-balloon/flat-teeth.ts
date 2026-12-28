// Cragmuff's own (claude/boss-cragmuff-own, kit/flat-teeth.ts), word for word:
// when that file is in the kit, import it in mouth.ts and delete this one.
// The only teeth a boss shows: one flat row under its upper lip, each as long as
// its neighbors, with its two lower corners rounded. Never a point (tested by
// tests/unit/boss-flat-teeth.test.ts).
import { line, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import type { Pt } from "../kit/view";

/**
 * A place on the row: along the lip (-1 to 1), and down a tooth (0 its root, 1
 * its foot). `facing`, where a head turns: 0 or less is out of sight.
 */
type OnRow = (u: number, down: number) => Pt & { facing?: number };
/** Which stretch of the lip has teeth, and how many. */
export interface Stretch {
  from: number;
  to: number;
  count: number;
}
/** A tooth's outline: its root's corners, and its foot's, each rounded from one point to another. */
export interface FlatTooth {
  /** The band behind it, edge to edge with its neighbors': small, the row stays one. */
  band: [Pt, Pt, Pt, Pt];
  roots: [Pt, Pt];
  /** Left corner, then right: where it starts to round, the corner itself, where it ends. */
  feet: [[Pt, Pt, Pt], [Pt, Pt, Pt]];
}
/** Clear of the mouth's corners, which would cut a tooth to a sliver. */
const WHOLE: Stretch = { from: -0.84, to: 0.84, count: 6 },
  /** Shares of a tooth's width: the gap at each side, and its corners' round. */
  GAP = 0.05,
  ROUND = 0.24,
  /** Where down its side it starts to round, and how far its root is up in the gum. */
  SIDE = 0.74,
  ROOT = -0.3,
  FACING = 0.02;

/** The row's teeth that a view shows. */
export function flatRow(
  at: OnRow,
  { from, to, count }: Stretch = WHOLE,
): FlatTooth[] {
  const wide = (to - from) / count,
    gap = wide * GAP,
    round = wide * ROUND;
  return Array.from({ length: count }, (_, i) => from + i * wide)
    .filter((u) => (at(u + wide / 2, 0).facing ?? 1) > FACING)
    .map((u) => {
      const [l, r] = [u + gap, u + wide - gap];
      return {
        band: [
          at(u, ROOT),
          at(u + wide, ROOT),
          at(u + wide, SIDE),
          at(u, SIDE),
        ],
        roots: [at(l, ROOT), at(r, ROOT)],
        feet: [
          [at(l, SIDE), at(l, 1), at(l + round, 1)],
          [at(r - round, 1), at(r, 1), at(r, SIDE)],
        ],
      };
    });
}
export function paintFlatRow(
  ctx: Ctx,
  at: OnRow,
  { tooth, seam, fine }: { tooth: string; seam: string; fine: number },
  stretch?: Stretch,
) {
  const row = flatRow(at, stretch);
  ctx.fillStyle = tooth;
  for (const { band } of row) {
    const shape = new Path2D();
    for (const p of band) shape.lineTo(p.x, p.y);
    shape.closePath();
    ctx.fill(shape);
  }
  for (const { roots, feet } of row) {
    const shape = new Path2D();
    shape.moveTo(roots[0].x, roots[0].y);
    for (const [from, corner, to] of feet) {
      shape.lineTo(from.x, from.y);
      shape.quadraticCurveTo(corner.x, corner.y, to.x, to.y);
    }
    shape.lineTo(roots[1].x, roots[1].y);
    shape.closePath();
    ctx.fillStyle = tooth;
    ctx.fill(shape);
    line(ctx, shape, alpha(seam, 0.38), 0.9 * fine);
  }
}
