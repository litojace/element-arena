// The ink his pot stands in, about its middle: a small shining lip of violet
// all round the foot, the same under every copy. It must never pass for the
// shadow only the real one casts: so it is light, wet and rimmed, and reaches
// no further one way than another.
import { dot, line, radial, type Ctx } from "../kit/brush";
import { alpha, tone } from "../kit/color";
import type { Materials } from "../inkpurr/palette";

/**
 * Half its width and height, in the battle's units. No wider: the red mark of
 * a locked body lies round it and has to show (tap-target.spec.ts).
 */
const WIDE = 56,
  TALL = 14.5;
/** Its edge runs out in small lobes all round, as spilled ink does. */
function edgeOf() {
  const edge = new Path2D();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2,
      r = 1 + 0.045 * Math.cos(a * 8),
      x = Math.cos(a) * WIDE * r,
      y = Math.sin(a) * TALL * r;
    if (i) edge.lineTo(x, y);
    else edge.moveTo(x, y);
  }
  edge.closePath();
  return edge;
}
export function paintPool(ctx: Ctx, m: Materials) {
  const edge = edgeOf();
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, WIDE, [
    [0, tone(m.ink, 0.1)],
    [0.7, tone(m.ink, 0.45)],
    [1, tone(m.ink, 0.8)],
  ]);
  ctx.fill(edge);
  ctx.save();
  ctx.clip(edge);
  line(ctx, edge, m.bright, 4);
  for (const side of [-1, 1])
    dot(ctx, side * 47, 5, 5, 1.6, alpha(m.gloss, 0.85), -side * 0.5);
  ctx.restore();
}
