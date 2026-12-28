// A ram's own mouth, laid over the bosses' shared one (kit/mouth.ts): no pointed
// tooth in any mood, only one row of flat ones, and cheeks puffed in a huff.
import { inside, line, through, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import type { MouthOn, MouthShape } from "../kit/mouth";
import type { Pt } from "../kit/view";
import { blush } from "../sculpt/marks";
import type { Stuff } from "./palette";

export interface RamMouth extends Omit<MouthShape, "teeth"> {
  /** One row of flat teeth under the upper lip: how much of the gape it fills. */
  row?: number;
  /** How far its cheeks are puffed, 0 to 1. */
  puff?: number;
}

const TOOTH = "#fff6e6",
  GUM = "#d98a72",
  /** Teeth from one end of its lip to the other. */
  COUNT = 6,
  STEPS = 32,
  FACING = 0.02;

/** The opening between its lips, as this view shows it. */
function opening(on: MouthOn, { half, line: lip, gape }: RamMouth): Path2D {
  const along = (down: (u: number) => number) =>
      Array.from({ length: STEPS + 1 }, (_, i) => (2 * i) / STEPS - 1)
        .map((u) => on(u * half, down(u)))
        .filter((p) => p.facing > FACING),
    points = [
      ...along(lip),
      ...along((u) => lip(u) - (gape?.(u) ?? 0)).reverse(),
    ],
    shape = new Path2D();
  points.forEach((p, i) =>
    i ? shape.lineTo(p.x, p.y) : shape.moveTo(p.x, p.y),
  );
  shape.closePath();
  return shape;
}
/** One flat tooth from u0 to u1, its two lower corners rounded. */
function tooth(at: (u: number, down: number) => Pt, u0: number, u1: number) {
  const gap = (u1 - u0) * 0.05,
    [l, r] = [u0 + gap, u1 - gap],
    round = (u1 - u0) * 0.24,
    path = new Path2D(),
    to = (p: Pt, by?: Pt) =>
      by ? path.quadraticCurveTo(by.x, by.y, p.x, p.y) : path.lineTo(p.x, p.y),
    top = at(l, -0.3);
  path.moveTo(top.x, top.y);
  to(at(l, 0.74));
  to(at(l + round, 1), at(l, 1));
  to(at(r - round, 1));
  to(at(r, 0.74), at(r, 1));
  to(at(r, -0.3));
  path.closePath();
  return path;
}
/** The row, inside its open mouth and under the lips' own line. */
export function flatTeeth(
  ctx: Ctx,
  on: MouthOn,
  shape: RamMouth,
  m: Stuff,
  fine: number,
) {
  const { half, line: lip, gape, row } = shape;
  if (!row || !gape) return;
  const long = gape(0) * row,
    at = (u: number, down: number) => on(u * half, lip(u) - down * long),
    mouth = opening(on, shape);
  inside(ctx, mouth, () => {
    for (let i = 0; i < COUNT; i++) {
      const u0 = (2 * i) / COUNT - 1,
        u1 = u0 + 2 / COUNT;
      if (on(((u0 + u1) / 2) * half, lip(0)).facing < FACING) continue;
      const one = tooth(at, u0, u1);
      ctx.fillStyle = TOOTH;
      ctx.fill(one);
      line(ctx, one, alpha(m.line, 0.7), 1.1 * fine);
    }
    // The lip's shade over their roots.
    const roots = Array.from({ length: 9 }, (_, i) => at(i / 4 - 1, 0.05));
    line(ctx, through(roots), alpha(GUM, 0.55), 2.6 * fine);
  });
  line(ctx, mouth, m.line, 2.4 * fine);
}
/** Its cheeks, blown out at the mouth's ends: warm, round, held in by a crease. */
export function puffedCheeks(
  ctx: Ctx,
  on: MouthOn,
  { half, line: lip, puff = 0 }: RamMouth,
  m: Stuff,
  fine: number,
) {
  if (!puff) return;
  for (const side of [-1, 1]) {
    const y = lip(side),
      cheek = on(side * half * 1.5, y + 3);
    if (cheek.facing < 0.1) continue;
    const wide = 0.3 + 0.7 * cheek.wide;
    blush(ctx, cheek, 8.5 * puff * wide, 7.5 * puff, "#ff7a5a", 0.42 * puff);
    const crease = [
      [1.12, 4.6],
      [1.27, 2.2],
      [1.3, -0.6],
      [1.22, -3.2],
    ].map(([out, up]) => on(side * half * out, y + up * puff));
    line(ctx, through(crease), m.line, 1.9 * fine);
  }
}
