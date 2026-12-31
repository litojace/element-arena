// The pool of ink under Inkpurr, seen a little from above, rings running out
// over it; (0, 0) is its middle.
import { alpha, tone } from "../kit/color";
import { inside, radial, type Ctx } from "../kit/brush";
import { lightEdges } from "./liquid";
import type { Materials } from "./palette";

export function paintPuddle(ctx: Ctx, m: Materials) {
  const pool = new Path2D();
  const lobes = 22;
  for (let i = 0; i <= 88; i++) {
    const a = (i / 88) * Math.PI * 2,
      k =
        1 +
        0.05 * Math.sin(a * 3 + 1) +
        0.045 * Math.sin(a * 5 + 0.4) +
        0.02 * Math.sin(a * lobes * 0.5),
      p = { x: Math.cos(a) * 56 * k, y: Math.sin(a) * 17 * k };
    if (i) pool.lineTo(p.x, p.y);
    else pool.moveTo(p.x, p.y);
  }
  pool.closePath();
  const b = { x0: -56, y0: -17, x1: 56, y1: 17 };
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 58, [
    [0, tone(m.ink, 0.02)],
    [0.55, tone(m.ink, 0.12)],
    [1, tone(m.ink, 0.4)],
  ]);
  ctx.fill(pool);
  inside(ctx, pool, () => {
    ctx.lineCap = "round";
    for (const [k, from, sweep, strong] of [
      [0.82, 0.3, 2.3, 0.85],
      [0.82, 3.6, 1.9, 0.6],
      [0.58, 5.2, 2.6, 0.75],
      [0.58, 2.1, 1.7, 0.5],
      [0.34, 0.2, 4.4, 0.7],
    ]) {
      ctx.beginPath();
      ctx.ellipse(0, 1, 60 * k, 17.5 * k, 0, from, from + sweep);
      ctx.strokeStyle = alpha(m.flow, strong);
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0.2, 60 * k, 17.5 * k, 0, from + 0.2, from + sweep * 0.6);
      ctx.strokeStyle = alpha(m.bright, strong * 0.8);
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  });
  lightEdges(ctx, pool, b, m, 1.3);
}
