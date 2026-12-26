// A drop of water thrown up: round below, drawn to a point above.
import { dot, line, linear, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import type { Materials } from "./palette";

export function paintDrop(ctx: Ctx, m: Materials) {
  const p = new Path2D();
  p.moveTo(0, -9);
  p.bezierCurveTo(2, -4, 5.4, -1, 5.4, 3);
  p.bezierCurveTo(5.4, 9.4, -5.4, 9.4, -5.4, 3);
  p.bezierCurveTo(-5.4, -1, -2, -4, 0, -9);
  p.closePath();
  ctx.fillStyle = linear(ctx, { x: 0, y: -9 }, { x: 0, y: 8 }, [
    [0, alpha(m.gleam, 0.95)],
    [0.5, alpha(m.sky, 0.9)],
    [1, alpha(m.glow, 0.95)],
  ]);
  ctx.fill(p);
  line(ctx, p, alpha(m.gleam, 0.9), 1.1);
  dot(ctx, -1.9, 2.4, 1.3, 2, m.gleam, 0.3);
}
