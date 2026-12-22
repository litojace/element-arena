// The night sky inside Inkpurr (direction B): drifts of light, stars, and a
// constellation of a cat, clipped to its body by the caller.
import { alpha, seeded } from "../kit/color";
import { line, wash, type Ctx } from "../kit/brush";
import type { Bounds } from "./liquid";
import type { Materials } from "./palette";

/** A four-pointed star. */
function star(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      k = i % 2 ? r * 0.26 : r;
    ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  ctx.fill();
}
export function paintSky(ctx: Ctx, view: number, b: Bounds, m: Materials) {
  const w = b.x1 - b.x0,
    h = b.y1 - b.y0,
    at = (u: number, v: number) => ({ x: b.x0 + w * u, y: b.y0 + h * v });
  // One band of light crosses it, as the Milky Way does.
  for (const [u, v, rx, ry, strong] of [
    [0.2, 0.74, 0.3, 0.13, 0.75],
    [0.48, 0.68, 0.34, 0.14, 0.7],
    [0.78, 0.58, 0.3, 0.13, 0.7],
  ]) {
    const p = at(u, v);
    wash(
      ctx,
      p.x,
      p.y,
      w * rx,
      h * ry,
      alpha(m.deepGlow, strong),
      alpha(m.deepGlow, 0),
      -0.32,
    );
    wash(
      ctx,
      p.x,
      p.y - 2,
      w * rx * 0.6,
      h * ry * 0.4,
      alpha(m.bright, strong * 0.5),
      alpha(m.bright, 0),
      -0.32,
    );
  }
  const random = seeded(71 + view);
  for (let i = 0; i < 46; i++) {
    const p = at(random(), 0.06 + random() * 0.9),
      r = 0.9 + random() * 1.3;
    ctx.fillStyle = alpha(
      random() > 0.7 ? "#ffe6a6" : "#ffffff",
      0.55 + random() * 0.4,
    );
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [u, v, r] of [
    [0.16, 0.62, 6],
    [0.86, 0.72, 7],
    [0.66, 0.86, 5],
    [0.3, 0.9, 5.5],
  ]) {
    const p = at(u, v);
    star(ctx, p.x, p.y, r, alpha("#fff3cf", 0.95));
  }
  if (view < 3) return;
  // Its back carries a constellation: a cat's head, ear tip to ear tip.
  const stars = [
    [0.33, 0.33],
    [0.43, 0.42],
    [0.57, 0.42],
    [0.67, 0.33],
    [0.66, 0.54],
    [0.5, 0.64],
    [0.34, 0.54],
  ].map(([u, v]) => at(u, v));
  const lines = new Path2D();
  stars.forEach((p, i) =>
    i ? lines.lineTo(p.x, p.y) : lines.moveTo(p.x, p.y),
  );
  lines.closePath();
  line(ctx, lines, alpha(m.gold[3], 0.5), 1.3);
  for (const p of stars) star(ctx, p.x, p.y, 5, m.gold[4]);
}
