// Crackle's own weather: the puddle he stands in and the drops off his wires;
// and the sparks a charged twin throws.
import { dot, line, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";

export const PUDDLE = { rx: 62, ry: 16 };
/** Rain water on the floor, about its middle. */
export function paintPuddle(ctx: Ctx) {
  const { rx, ry } = PUDDLE,
    p = new Path2D();
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * Math.PI * 2,
      r = 1 + 0.05 * Math.sin(a * 3 + 0.8) + 0.04 * Math.sin(a * 5);
    p.lineTo(Math.cos(a) * rx * r, Math.sin(a) * ry * r);
  }
  p.closePath();
  line(ctx, p, "#21427c", 4);
  ctx.fillStyle = "#5f9ad8";
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  dot(ctx, 0, ry * 0.35, rx * 0.9, ry * 0.75, "#3f76bc");
  dot(ctx, -rx * 0.45, -ry * 0.45, rx * 0.34, ry * 0.16, "#d8f0ff");
  ctx.restore();
}
/** One drop, its tip at the origin. */
export function paintDrop(ctx: Ctx) {
  const long = 14,
    p = new Path2D();
  p.moveTo(0, 0);
  p.quadraticCurveTo(4.8, long * 0.75, 0, long);
  p.quadraticCurveTo(-4.8, long * 0.75, 0, 0);
  line(ctx, p, "#1c3a80", 3.4);
  ctx.fillStyle = "#a8dcff";
  ctx.fill(p);
  dot(ctx, -0.8, long * 0.72, 1, 1.6, "#ffffff");
}
/** A four-pointed spark, glowing, on the tip of a rod. */
export function paintSpark(ctx: Ctx) {
  const r = 11;
  wash(
    ctx,
    0,
    0,
    r * 2.6,
    r * 2.6,
    alpha("#ffe98a", 0.75),
    alpha("#ffe98a", 0),
    0,
    0,
  );
  const p = new Path2D();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2,
      k = i % 2 ? r * 0.34 : r * 1.25;
    p.lineTo(Math.sin(a) * k, -Math.cos(a) * k);
  }
  p.closePath();
  line(ctx, p, "#a45a10", 2.4);
  ctx.fillStyle = "#fffbe0";
  ctx.fill(p);
}
