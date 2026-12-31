// Its heart, a hot glass charm in a gold setting at its hoop, and the tassel
// that swings under it.
import { inside, line, linear, radial, type Ctx } from "../kit/brush";
import { LINE } from "./palette";

/** A heart about its middle, `r` from there to its side. */
export function heartOf(r: number) {
  const p = new Path2D();
  p.moveTo(0, r * 0.95);
  p.bezierCurveTo(-r * 0.45, r * 0.55, -r * 1.08, r * 0.12, -r, -r * 0.42);
  p.bezierCurveTo(-r * 0.9, -r * 0.98, -r * 0.2, -r * 1.02, 0, -r * 0.45);
  p.bezierCurveTo(r * 0.2, -r * 1.02, r * 0.9, -r * 0.98, r, -r * 0.42);
  p.bezierCurveTo(r * 1.08, r * 0.12, r * 0.45, r * 0.55, 0, r * 0.95);
  p.closePath();
  return p;
}
/** A four-pointed glint. */
function sparkle(ctx: Ctx, x: number, y: number, r: number) {
  const star = new Path2D();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      next = a + Math.PI / 2;
    if (!i) star.moveTo(x + r, y);
    star.quadraticCurveTo(x, y, x + Math.cos(next) * r, y + Math.sin(next) * r);
  }
  ctx.fillStyle = "#fffdf2";
  ctx.fill(star);
}
export function paintHeart(ctx: Ctx) {
  const setting = heartOf(16.5),
    glass = heartOf(11.5);
  line(ctx, setting, LINE, 4.2);
  ctx.fillStyle = linear(ctx, { x: -12, y: -14 }, { x: 10, y: 16 }, [
    [0, "#fff2ae"],
    [0.5, "#eba62c"],
    [1, "#9a560c"],
  ]);
  ctx.fill(setting);
  line(ctx, glass, "#7a3206", 2);
  ctx.fillStyle = radial(ctx, { x: 0, y: 2 }, 14, [
    [0, "#fffbe2"],
    [0.45, "#ffd45e"],
    [1, "#ff7a2a"],
  ]);
  ctx.fill(glass);
  sparkle(ctx, -4.5, -4.5, 4.6);
}
/** From the point of the heart down. */
export function paintTassel(ctx: Ctx) {
  const threads = new Path2D();
  threads.moveTo(-4.5, 0);
  threads.bezierCurveTo(-9, 8, -10, 16, -11, 24);
  threads.quadraticCurveTo(0, 29, 11, 23);
  threads.bezierCurveTo(9, 14, 8, 8, 4.5, 0);
  threads.closePath();
  line(ctx, threads, LINE, 4.2);
  ctx.fillStyle = linear(ctx, { x: -10, y: 0 }, { x: 11, y: 0 }, [
    [0, "#ff8a4a"],
    [0.4, "#e23c22"],
    [1, "#8f1712"],
  ]);
  ctx.fill(threads);
  inside(ctx, threads, () => {
    for (const x of [-6, -2, 2, 6]) {
      const thread = new Path2D();
      thread.moveTo(x * 0.5, 0);
      thread.quadraticCurveTo(x, 12, x * 1.35, 30);
      line(ctx, thread, "rgba(94,12,10,0.6)", 1.1);
    }
    ctx.fillStyle = "#ffcf5a";
    ctx.fillRect(-12, 3.5, 24, 3);
  });
}
