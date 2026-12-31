// Mirrors that have come off the ball: standing on end all round it when it
// is cross, and lifting away from it as it raises its halo.
import { inside, line, linear, type Ctx } from "../kit/brush";
import { alpha, seeded, tone } from "../kit/color";
import { VIEWS, add, vec, type Pt, type Vec } from "../kit/view";
import { FLASHES, LINE, ROOMS } from "./palette";
import { BALL } from "./solids";

const COUNT = 120,
  GOLDEN = 2.39996;
/** Every standing mirror's way out of the ball, over all but its underside. */
const STANDING: { d: Vec; long: number; color: string }[] = (() => {
  const rand = seeded(23);
  return Array.from({ length: COUNT }, (_, i) => {
    const y = 0.99 - (i / COUNT) * 1.2,
      r = Math.sqrt(1 - y * y),
      a = i * GOLDEN;
    return {
      d: vec(Math.cos(a) * r, y, Math.sin(a) * r),
      long: 11 + 11 * rand(),
      color: FLASHES.blazing[Math.floor(rand() * FLASHES.blazing.length)],
    };
  });
})();
const plate = (corners: Pt[]) => {
  const p = new Path2D();
  for (const c of corners) p.lineTo(c.x, c.y);
  p.closePath();
  return p;
};
/** One mirror, its corners in turn from the one the light meets first. */
function paintMirror(ctx: Ctx, corners: Pt[], color: string) {
  const shape = plate(corners),
    [a, , c] = corners;
  line(ctx, shape, LINE, 2.6);
  ctx.fillStyle = linear(ctx, a, c, [
    [0, "#ffffff"],
    [0.35, color],
    [0.62, tone(ROOMS.calm, 0.75)],
    [1, tone(ROOMS.calm, 0.12)],
  ]);
  ctx.fill(shape);
  inside(ctx, shape, () => line(ctx, shape, alpha("#ffffff", 0.75), 1.6));
}
export function paintStanding(ctx: Ctx, v: number) {
  const V = VIEWS[v];
  STANDING.map((s) => ({
    ...s,
    a: V.at(add(BALL.at, s.d, BALL.r - 8)),
    b: V.at(add(BALL.at, s.d, BALL.r + s.long)),
    facing: V.turn(s.d).z,
  }))
    // Those at the ball's edge or beyond it: one facing us would hide it.
    .filter((s) => s.facing < 0.25 && s.facing > -0.7)
    .sort((p, q) => p.facing - q.facing)
    .forEach(({ a, b, color }) => {
      const l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
        [nx, ny] = [(-(b.y - a.y) / l) * 4.8, ((b.x - a.x) / l) * 4.8];
      paintMirror(
        ctx,
        [
          { x: b.x - nx, y: b.y - ny },
          { x: b.x + nx, y: b.y + ny },
          { x: a.x + nx, y: a.y + ny },
          { x: a.x - nx, y: a.y - ny },
        ],
        color,
      );
    });
}
/** One on its own, about its middle. */
export const paintLoose = (ctx: Ctx, color: string) =>
  paintMirror(
    ctx,
    [
      { x: -6, y: -5.4 },
      { x: 5.4, y: -6 },
      { x: 6, y: 5.4 },
      { x: -5.4, y: 6 },
    ],
    color,
  );
