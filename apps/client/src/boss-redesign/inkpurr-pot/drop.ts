// A drop of wet ink, hanging, falling or rising.
import { dot, line, radial, type Ctx } from "../kit/brush";
import type { Pt } from "../kit/view";
import { LINE } from "./palette";

/** A hanging or falling drop, `r` round. */
export function paintDrop(ctx: Ctx, at: Pt, r: number, tail = 1.4, up = false) {
  ctx.save();
  ctx.translate(at.x, at.y);
  if (up) ctx.scale(1, -1);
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
  ctx.scale(1, up ? -1 : 1);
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
