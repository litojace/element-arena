// The pool of ink he sits in, about its middle; and the lantern's light on
// it. That light stays inside the pool: none falls on the yard's floor, where
// it could pass for a lit tile or a warning.
import { dot, line, radial, wash, type Ctx } from "../kit/brush";
import { alpha, tone } from "../kit/color";
import type { Materials } from "../inkpurr/palette";

/**
 * Half its width and height, in the battle's units. No wider: the red mark of
 * a locked body lies round it and has to show (tap-target.spec.ts).
 */
const WIDE = 84,
  TALL = 22;
/** Its edge runs out in lobes, as spilled ink does. */
function edgeOf() {
  const edge = new Path2D();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2,
      r = 1 + 0.05 * Math.sin(a * 3 + 0.6) + 0.04 * Math.sin(a * 5 + 2),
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
/** The lantern's light lying on it, broken by the ripples. */
export function paintShine(ctx: Ctx) {
  ctx.save();
  ctx.clip(edgeOf());
  wash(ctx, 0, 5, 66, 17, alpha("#d8502c", 0.6), alpha("#a02c50", 0));
  for (const [y, wide, strong] of [
    [11, 38, 0.8],
    [15, 28, 0.6],
    [18.5, 17, 0.45],
  ])
    wash(ctx, 1, y, wide, 2.4, alpha("#ffc05e", strong), alpha("#ff8a3c", 0));
  ctx.restore();
}
