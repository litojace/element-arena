// A storm's own marks, painted over a lit scene: bolts, an arc between two
// points, rain, and the glow round them.
import {
  dot,
  line,
  wash,
  type Ctx,
} from "../../../../../apps/client/src/boss-redesign/kit/brush";
import {
  alpha,
  seeded,
} from "../../../../../apps/client/src/boss-redesign/kit/color";
import type { Pt } from "../../../../../apps/client/src/boss-redesign/kit/view";

/** A little gold bolt, its top at (x, y), `k` its size. */
export function bolt(ctx: Ctx, x: number, y: number, k: number) {
  const p = new Path2D();
  [
    [4, 0],
    [-9, 17],
    [0, 17],
    [-6, 36],
    [13, 11],
    [4, 11],
    [12, 0],
  ].forEach(([a, b], i) =>
    i ? p.lineTo(x + a * k, y + b * k) : p.moveTo(x + a * k, y + b * k),
  );
  p.closePath();
  line(ctx, p, "#4a2410", 5);
  ctx.fillStyle = "#ffe05a";
  ctx.fill(p);
}
const jagged = (from: Pt, to: Pt, wild: number, seed: number) => {
  const rand = seeded(seed),
    p = new Path2D(),
    dx = to.x - from.x,
    dy = to.y - from.y,
    n = Math.max(4, Math.round(Math.hypot(dx, dy) / 13));
  p.moveTo(from.x, from.y);
  for (let i = 1; i < n; i++) {
    const t = i / n,
      off = (i % 2 ? 1 : -1) * wild * (0.45 + rand() * 0.55);
    p.lineTo(
      from.x + dx * t - (dy / Math.hypot(dx, dy)) * off,
      from.y + dy * t + (dx / Math.hypot(dx, dy)) * off,
    );
  }
  p.lineTo(to.x, to.y);
  return p;
};
/** Lightning that jumps from one point to another. */
export function arc(ctx: Ctx, from: Pt, to: Pt, thick = 5, seed = 3) {
  const p = jagged(from, to, thick * 1.7, seed);
  ctx.save();
  ctx.lineJoin = "miter";
  line(ctx, p, "rgba(255,226,96,.28)", thick * 4);
  line(ctx, p, "#a45a10", thick * 1.9);
  line(ctx, p, "#ffe05a", thick * 1.25);
  line(ctx, p, "#ffffff", thick * 0.5);
  ctx.restore();
  for (const q of [from, to]) spark(ctx, q, thick * 1.7);
}
/** A four-pointed spark, glowing. */
export function spark(ctx: Ctx, { x, y }: Pt, r: number) {
  wash(
    ctx,
    x,
    y,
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
    p.lineTo(x + Math.sin(a) * k, y - Math.cos(a) * k);
  }
  p.closePath();
  line(ctx, p, "#a45a10", 2.4);
  ctx.fillStyle = "#fffbe0";
  ctx.fill(p);
}
/** Drops falling between `left` and `right`, from `top` down to `foot`. */
export function rain(
  ctx: Ctx,
  {
    left,
    right,
    top,
    foot,
    n,
  }: { left: number; right: number; top: number; foot: number; n: number },
  seed = 5,
) {
  const rand = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = left + ((right - left) * (i + 0.25 + rand() * 0.5)) / n,
      y = top + (foot - top) * (((i * 0.618) % 1) * 0.85),
      long = 11 + rand() * 6,
      p = new Path2D();
    p.moveTo(x, y);
    p.quadraticCurveTo(x + 4.6, y + long * 0.75, x, y + long);
    p.quadraticCurveTo(x - 4.6, y + long * 0.75, x, y);
    line(ctx, p, "#1c3a80", 3.4);
    ctx.fillStyle = "#a8dcff";
    ctx.fill(p);
    dot(ctx, x - 0.8, y + long * 0.72, 1, 1.6, "#ffffff");
  }
}
/** Rain water on the floor. */
export function puddle(ctx: Ctx, x: number, y: number, rx: number, ry: number) {
  const p = new Path2D();
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * Math.PI * 2,
      r = 1 + 0.05 * Math.sin(a * 3 + 0.8) + 0.04 * Math.sin(a * 5);
    p.lineTo(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r);
  }
  p.closePath();
  line(ctx, p, "#21427c", 4);
  ctx.fillStyle = "#5f9ad8";
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  dot(ctx, x, y + ry * 0.35, rx * 0.9, ry * 0.75, "#3f76bc");
  dot(ctx, x - rx * 0.45, y - ry * 0.45, rx * 0.34, ry * 0.16, "#d8f0ff");
  ctx.restore();
}
