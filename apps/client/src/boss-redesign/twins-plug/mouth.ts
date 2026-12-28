// A twin's mouth: a line along the bell, or open on a tongue, with one fang
// for Fizz's grin and a row of teeth for a temper.
import { inside, line, radial, dot, through, type Ctx } from "../kit/brush";
import type { Pt } from "../kit/view";
import type { TwinInks } from "./palette";

/** A point of the face `u` along the mouth (−1 to 1), `down` from its line. */
export type AlongMouth = (u: number, down: number) => Pt;
export interface MouthShape {
  /** Half its width, and how far down its line is at u. */
  half: number;
  line(u: number): number;
  /** How far down it opens at u. */
  gape?(u: number): number;
  teeth?: "fang" | "row";
}
const STEPS = 24,
  TOOTH = "#fffdf4";
const along = (on: (u: number) => Pt) =>
  Array.from({ length: STEPS + 1 }, (_, i) => on((2 * i) / STEPS - 1));

export function paintMouth(
  ctx: Ctx,
  at: AlongMouth,
  { line: lip, gape, teeth }: MouthShape,
  [deep, lips, tongue]: TwinInks["mouth"],
  ink: string,
) {
  const top = along((u) => at(u, lip(u)));
  if (!gape) {
    line(ctx, through(top), ink, 3.4);
    return;
  }
  const low = along((u) => at(u, lip(u) + gape(u))),
    shape = new Path2D();
  for (const p of [...top, ...[...low].reverse()]) shape.lineTo(p.x, p.y);
  shape.closePath();
  const middle = at(0, lip(0) + gape(0) * 0.3),
    wide = Math.abs(top[STEPS].x - top[0].x);
  ctx.fillStyle = radial(ctx, middle, Math.max(6, wide * 0.6), [
    [0, deep],
    [1, lips],
  ]);
  ctx.fill(shape);
  inside(ctx, shape, () => {
    const foot = at(0, lip(0) + gape(0) * 1.02);
    dot(ctx, foot.x, foot.y, wide * 0.29, gape(0) * 0.4, tongue);
    if (teeth === "row")
      for (const [u, long] of ROW) {
        tooth(ctx, at, lip, u, 0.17, Math.min(long, gape(u) * 0.55), ink);
      }
    if (teeth === "fang")
      tooth(ctx, at, lip, 0.46, 0.19, gape(0.46) * 0.72, ink);
  });
  line(ctx, shape, ink, 2.8);
}
/** Its upper teeth: where along the lip, and how long. */
const ROW: [u: number, long: number][] = [
  [-0.52, 8],
  [-0.17, 4.6],
  [0.17, 4.6],
  [0.52, 8],
];
function tooth(
  ctx: Ctx,
  at: AlongMouth,
  lip: (u: number) => number,
  u: number,
  half: number,
  long: number,
  ink: string,
) {
  const back = Math.sign(long) * -2,
    [a, tip, b] = [
      at(u - half, lip(u - half) + back),
      at(u, lip(u) + long),
      at(u + half, lip(u + half) + back),
    ],
    shape = new Path2D();
  shape.moveTo(a.x, a.y);
  shape.quadraticCurveTo(
    (a.x + tip.x) / 2 - 0.4,
    tip.y - long * 0.2,
    tip.x,
    tip.y,
  );
  shape.quadraticCurveTo((b.x + tip.x) / 2 + 0.4, tip.y - long * 0.2, b.x, b.y);
  shape.closePath();
  ctx.fillStyle = TOOTH;
  ctx.fill(shape);
  line(ctx, shape, ink, 1.1);
}
