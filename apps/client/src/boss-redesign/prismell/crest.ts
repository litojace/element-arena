// Prismell's crystal standing on end once it is furious: splinters of opal
// bristle all round its shell, behind it, like a peacock's fan.
import { line, linear, type Ctx } from "../kit/brush";
import { alpha, seeded, tone } from "../kit/color";
import { VIEWS, add, unit, vec, type Vec } from "../kit/view";
import type { Box } from "./body";
import type { Materials } from "./palette";
import { ROUND } from "./shape";

export const CREST_BOX: Box = [-126, -126, 126, 116];
/** Every splinter's way out of the shell, over all but its underside. */
const COUNT = 105;
const WAYS: { d: Vec; long: number; tone: number }[] = (() => {
  const rand = seeded(17);
  return Array.from({ length: COUNT }, (_, i) => {
    const y = 0.98 - (i / COUNT) * 1.12,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996;
    return {
      d: vec(Math.cos(a) * r, y, Math.sin(a) * r),
      long: 15 + 15 * rand(),
      tone: Math.floor(rand() * 6),
    };
  });
})();

export function paintCrest(ctx: Ctx, view: number, m: Materials) {
  const V = VIEWS[view];
  WAYS.map((s) => {
    const root = vec(s.d.x * ROUND.x, s.d.y * ROUND.y, s.d.z * ROUND.z),
      out = unit(vec(s.d.x / ROUND.x, s.d.y / ROUND.y, s.d.z / ROUND.z));
    return {
      ...s,
      a: V.at(add(root, out, -9)),
      b: V.at(add(root, out, s.long)),
      facing: V.turn(out).z,
    };
  })
    // Those at the shell's edge or beyond it: one facing us would hide it.
    .filter((s) => s.facing < 0.3 && s.facing > -0.75)
    .sort((a, b) => a.facing - b.facing)
    .forEach(({ a, b, tone: t, long }) => {
      const [dx, dy] = [b.x - a.x, b.y - a.y],
        l = Math.hypot(dx, dy) || 1,
        [nx, ny] = [-dy / l, dx / l],
        w = 3.4 + long * 0.09,
        at = (along: number, side: number) => ({
          x: a.x + dx * along + nx * side * w,
          y: a.y + dy * along + ny * side * w,
        }),
        ramp = m.blazing[t];
      // Two faces meeting along a ridge, one in the light.
      for (const side of [1, -1]) {
        const face = new Path2D();
        [at(0, 0), at(0.1, side * 0.8), at(0.66, side), at(1, 0)].forEach(
          (p, i) => (i ? face.lineTo(p.x, p.y) : face.moveTo(p.x, p.y)),
        );
        face.closePath();
        const bright = nx * side * -0.5 + -ny * side * 0.8 > 0;
        ctx.fillStyle = linear(ctx, a, b, [
          [0, tone(ramp, bright ? 0.5 : 0.15)],
          [1, tone(ramp, bright ? 1 : 0.62)],
        ]);
        ctx.fill(face);
      }
      const ridge = new Path2D();
      ridge.moveTo(a.x, a.y);
      ridge.lineTo(b.x, b.y);
      line(ctx, ridge, alpha(m.gleam, 0.8), 0.8);
    });
}
