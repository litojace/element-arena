// A drop of wet ink, hanging or falling: round below, its tip above.
import { dot, line, radial, type Ctx } from "../kit/brush";
import type { Pt } from "../kit/view";
import { LINE } from "./palette";

/** How far above its middle a falling drop's tip is, in its radii past the first. */
export const FALLING_TAIL = 1.3;

/** A hanging or falling drop, `r` round. */
export function paintDrop(ctx: Ctx, at: Pt, r: number, tail = 1.4) {
  ctx.save();
  ctx.translate(at.x, at.y);
  const p = new Path2D();
  p.moveTo(0, -r * (1 + tail));
  p.bezierCurveTo(r * 0.3, -r * (0.6 + tail * 0.4), r, -r * 0.6, r, 0);
  p.arc(0, 0, r, 0, Math.PI);
  p.bezierCurveTo(
    -r,
    -r * 0.6,
    -r * 0.3,
    -r * (0.6 + tail * 0.4),
    0,
    -r * (1 + tail),
  );
  line(ctx, p, LINE, Math.min(3, r * 0.8));
  ctx.fillStyle = radial(ctx, { x: 0, y: r * 0.2 }, r * 1.6, [
    [0, "#5a35bd"],
    [0.6, "#2c1670"],
    [1, "#1a0c45"],
  ]);
  ctx.fill(p);
  dot(
    ctx,
    -r * 0.34,
    -r * 0.2,
    r * 0.24,
    r * 0.34,
    "rgba(247,243,255,0.95)",
    0.3,
  );
  ctx.restore();
}
