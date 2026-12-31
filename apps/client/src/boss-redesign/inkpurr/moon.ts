// The crescent on the tail, cut from gold; (0, 0) is where the tail holds it.
import { alpha, tone } from "../kit/color";
import { inside, line, linear, type Ctx } from "../kit/brush";
import type { Materials } from "./palette";

const R = 19;
/** Its middle, from where the tail holds it (the piece's own origin). */
export const MOON_AT = { x: 3, y: 2 - R };

export function crescent() {
  const p = new Path2D();
  // The outer edge the long way round, the bite back; its horns point right.
  p.arc(MOON_AT.x, MOON_AT.y, R, -0.72, 0.72, true);
  p.arc(MOON_AT.x + 10.5, MOON_AT.y, 13.6, 1.18, -1.18, false);
  p.closePath();
  return p;
}
export function paintMoon(ctx: Ctx, m: Materials) {
  const shape = crescent();
  ctx.fillStyle = linear(
    ctx,
    { x: MOON_AT.x - 12, y: MOON_AT.y - R },
    { x: 8, y: 0 },
    [
      [0, tone(m.gold, 0.86)],
      [0.5, tone(m.gold, 0.56)],
      [1, tone(m.gold, 0.26)],
    ],
  );
  ctx.fill(shape);
  inside(ctx, shape, () => {
    // Cut facets, some brighter, some deeper.
    const cuts: [number, number, number][] = [
      [-2.2, 0.95, 0.5],
      [2.9, 0.2, 0.35],
      [2.2, 0.85, 0.4],
      [-2.8, 0.7, 0.4],
      [1.5, 0.15, 0.35],
    ];
    ctx.translate(MOON_AT.x, MOON_AT.y);
    for (const [a, light, strong] of cuts) {
      ctx.fillStyle = tone(m.gold, light, strong);
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(Math.cos(a - 0.3) * 26, Math.sin(a - 0.3) * 26);
      ctx.lineTo(Math.cos(a + 0.24) * 26, Math.sin(a + 0.24) * 26);
      ctx.fill();
    }
    ctx.translate(-MOON_AT.x, -MOON_AT.y);
    line(ctx, shape, alpha("#fff6cf", 0.75), 2.4);
  });
}
