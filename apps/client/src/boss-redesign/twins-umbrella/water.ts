// Crackle's own weather: the puddle he stands in and the drops off his wires;
// and the sparks a charged twin throws.
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { dot, line, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";

/** Half of Crackle's puddle each way: round on the floor, as the fighters' rings are. */
export const PUDDLE = { rx: 62, ry: 62 * WORLD_ART.groundY };
/** Rain water on the floor, about its middle. */
export function paintPuddle(ctx: Ctx) {
  const { rx, ry } = PUDDLE,
    p = new Path2D();
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * Math.PI * 2,
      r = 1 + 0.022 * Math.sin(a * 3 + 0.8) + 0.02 * Math.sin(a * 5 + 1);
    p.lineTo(Math.cos(a) * rx * r, Math.sin(a) * ry * r);
  }
  p.closePath();
  line(ctx, p, "#21427c", 4);
  ctx.fillStyle = "#5f9ad8";
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  dot(ctx, 0, ry * 0.16, rx * 0.9, ry * 0.86, "#3f76bc");
  // Rings run out from where he stands in it, and the sky shines on its far side.
  for (const [k, width] of [
    [0.34, 2.6],
    [0.6, 2],
  ]) {
    const ring = new Path2D();
    ring.ellipse(0, 0, rx * k, ry * k, 0, 0, Math.PI * 2);
    line(ctx, ring, alpha("#a8d4f8", 0.55), width);
  }
  dot(ctx, -rx * 0.5, -ry * 0.62, rx * 0.24, ry * 0.08, "#d8f0ff", -0.35);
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
