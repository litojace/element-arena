// The flame heart that comes out under its hem while it is down: its weak
// point, so the brightest thing on it.
import { alpha } from "../kit/color";
import { inside, line, linear, wash, type Ctx } from "../kit/brush";
import type { Box } from "./lantern";
import type { Materials } from "./palette";

export const HEART_BOX: Box = [-38, -50, 38, 34];

/** A plump heart about (0, 0), some 50 across. */
export function heartShape(): Path2D {
  const p = new Path2D();
  p.moveTo(0, 24);
  p.bezierCurveTo(-14, 13, -27, 3, -25, -10);
  p.bezierCurveTo(-23, -22, -7, -24, 0, -11);
  p.bezierCurveTo(7, -24, 23, -22, 25, -10);
  p.bezierCurveTo(27, 3, 14, 13, 0, 24);
  p.closePath();
  return p;
}
export function paintHeart(ctx: Ctx, m: Materials) {
  wash(ctx, 0, 0, 34, 32, alpha(m.fire[2], 0.75), alpha(m.fire[1], 0));
  // It is a flame: a lick off each lobe.
  for (const [x, lean, tall] of [
    [-13, -5, 20],
    [12, 6, 24],
    [0, 3, 17],
  ]) {
    const lick = new Path2D();
    lick.moveTo(x - 8, -12);
    lick.quadraticCurveTo(x - 7, -20, x + lean, -18 - tall);
    lick.quadraticCurveTo(x + 9, -22, x + 8, -10);
    lick.closePath();
    ctx.fillStyle = linear(ctx, { x, y: -10 }, { x, y: -18 - tall }, [
      [0, alpha(m.fire[3], 1)],
      [0.6, alpha(m.fire[2], 1)],
      [1, alpha(m.fire[1], 0.95)],
    ]);
    ctx.fill(lick);
  }
  const heart = heartShape();
  ctx.fillStyle = linear(ctx, { x: 0, y: -20 }, { x: 0, y: 24 }, [
    [0, m.fire[4]],
    [0.45, m.fire[3]],
    [0.8, m.fire[2]],
    [1, m.fire[1]],
  ]);
  ctx.fill(heart);
  inside(ctx, heart, () => {
    wash(ctx, -11, -10, 9, 6, alpha(m.gleam, 1), alpha(m.gleam, 0), -0.6);
    wash(ctx, 4, 2, 16, 13, alpha(m.gleam, 0.7), alpha(m.gleam, 0));
  });
  line(ctx, heart, alpha(m.fire[0], 1), 2.6);
}
