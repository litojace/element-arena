// The ink his pot stands in, about its middle: a small shining lip of violet
// all round the foot, the same under every copy. It must never pass for the
// shadow only the real one casts: so it is light, wet and rimmed, and reaches
// no further one way than another.
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { line, radial, type Ctx } from "../kit/brush";
import { alpha, tone } from "../kit/color";
import type { Materials } from "../inkpurr/palette";

/**
 * Half its width and height, in the battle's units: round on the floor, as the
 * fighters' rings are. No wider: the red mark of a locked body lies round it
 * and has to show (tap-target.spec.ts).
 */
const WIDE = 62,
  TALL = WIDE * WORLD_ART.groundY;
/** The pot's foot is drawn from a lower eye than the floor: its middle is this far up. */
const MIDDLE = -6;
/** Its edge at `a` round, `k` of the way out: spilled ink, in soft lobes of no two sizes. */
function edgeAt(a: number, k = 1) {
  const r =
    k * (1 + 0.03 * Math.sin(a * 5 + 1.5) + 0.018 * Math.sin(a * 8 + 2));
  return { x: Math.cos(a) * WIDE * r, y: MIDDLE + Math.sin(a) * TALL * r };
}
function edgeFrom(from: number, to: number, k = 1) {
  const edge = new Path2D();
  for (let i = 0; i <= 120; i++) {
    const { x, y } = edgeAt(from + ((to - from) * i) / 120, k);
    edge.lineTo(x, y);
  }
  return edge;
}
export function paintPool(ctx: Ctx, m: Materials) {
  const edge = edgeFrom(0, Math.PI * 2);
  edge.closePath();
  ctx.fillStyle = radial(ctx, { x: 0, y: MIDDLE }, WIDE, [
    [0, tone(m.ink, 0.02)],
    [0.6, tone(m.ink, 0.25)],
    [1, tone(m.ink, 0.7)],
  ]);
  ctx.fill(edge);
  ctx.save();
  ctx.clip(edge);
  line(ctx, edge, m.bright, 4);
  // Wet: the light runs along inside its near edge, longer on the left.
  line(ctx, edgeFrom(1.75, 2.6, 0.84), alpha(m.gloss, 0.8), 2.6);
  line(ctx, edgeFrom(0.75, 1.05, 0.84), alpha(m.gloss, 0.55), 2);
  ctx.restore();
}
