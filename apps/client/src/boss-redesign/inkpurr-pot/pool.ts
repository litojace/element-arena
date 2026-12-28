// The ink his pot stands in, about its middle: a dark lip of it all round the
// foot, and a little spilt to one side. It is all the shade a pot has, the
// same under every copy: only the real one casts a shadow besides.
import { dot, line, radial, type Ctx } from "../kit/brush";
import { alpha, tone } from "../kit/color";
import type { Materials } from "../inkpurr/palette";

/**
 * Half its width and height, in the battle's units. No wider: the red mark of
 * a locked body lies round it and has to show (tap-target.spec.ts).
 */
const WIDE = 71,
  TALL = 16.5;
/** Its edge runs out in lobes, as spilled ink does. */
function edgeOf() {
  const edge = new Path2D();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2,
      // Most of it on his right: spilt there.
      r =
        1 +
        0.05 * Math.sin(a * 3 + 0.6) +
        0.04 * Math.sin(a * 5 + 2) +
        0.12 * Math.max(0, -Math.cos(a)) ** 3,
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
  ctx.fillStyle = radial(ctx, { x: 0, y: 2 }, WIDE, [
    [0, tone(m.ink, 0.42)],
    [0.6, tone(m.ink, 0.24)],
    [1, tone(m.ink, 0.06)],
  ]);
  ctx.fill(edge);
  ctx.save();
  ctx.clip(edge);
  line(ctx, edge, alpha(m.bright, 0.7), 3);
  dot(ctx, -62, -4, 9, 2, alpha(m.gloss, 0.75), -0.22);
  dot(ctx, -48, -8, 3.4, 1.3, alpha(m.gloss, 0.75), -0.2);
  ctx.restore();
}
