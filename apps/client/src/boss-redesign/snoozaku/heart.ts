// Snoozaku's star-heart, open on its chest once it is woken: a cut gem with
// a star shining inside.
import { dot, inside, line, linear, wash, type Ctx } from "../kit/brush";
import { alpha, tone } from "../kit/color";
import { paintStar } from "../kit/star";
import type { Box } from "./body";
import type { Materials } from "./palette";

export const HEART_BOX: Box = [-24, -24, 24, 22];
export function paintHeart(ctx: Ctx, m: Materials) {
  const p = new Path2D();
  p.moveTo(0, 13);
  p.bezierCurveTo(-4, 9, -16, 2, -16, -5);
  p.bezierCurveTo(-16, -13, -6, -16, 0, -8.5);
  p.bezierCurveTo(6, -16, 16, -13, 16, -5);
  p.bezierCurveTo(16, 2, 4, 9, 0, 13);
  p.closePath();
  wash(ctx, 0, -1, 22, 20, alpha(m.blush, 0.7), alpha(m.blush, 0));
  ctx.fillStyle = linear(ctx, { x: -12, y: -14 }, { x: 8, y: 12 }, [
    [0, tone(m.rose, 1)],
    [0.45, alpha(m.blush, 1)],
    [1, tone(m.blaze, 0.3)],
  ]);
  ctx.fill(p);
  inside(ctx, p, () => {
    // Its facets.
    for (const [x, y] of [
      [-16, -6],
      [-8, -14],
      [8, -14],
      [16, -6],
      [8, 6],
      [-8, 6],
    ]) {
      const facet = new Path2D();
      facet.moveTo(0, -1);
      facet.lineTo(x, y);
      line(ctx, facet, alpha(m.gleam, 0.45), 0.9);
    }
    wash(ctx, 0, -1, 9, 9, alpha(m.spark, 0.95), alpha(m.spark, 0));
  });
  line(ctx, p, tone(m.gold, 0.55), 2.2);
  line(ctx, p, tone(m.gold, 0.95, 0.8), 0.8);
  paintStar(ctx, m.gold, 6.4);
  dot(ctx, -8.5, -8, 3.2, 1.9, alpha(m.gleam, 0.9), -0.6);
}
