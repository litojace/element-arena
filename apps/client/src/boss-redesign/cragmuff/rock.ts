// The stones it shakes out of its fleece: brown rock with a vein of amber.
import { alpha, seeded, tone } from "../kit/color";
import { line, linear, type Ctx } from "../kit/brush";
import type { Pt } from "../kit/view";
import type { Materials } from "./palette";

const path = (points: Pt[], closed = true) => {
  const p = new Path2D();
  points.forEach(({ x, y }, i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  if (closed) p.closePath();
  return p;
};
/** One of four stones, about 24 units across. */
export function paintRock(ctx: Ctx, n: number, m: Materials) {
  const random = seeded(31 + n * 17),
    corners = 7;
  const rim = Array.from({ length: corners }, (_, i): Pt => {
    const a = ((i + random() * 0.45) / corners) * Math.PI * 2,
      r = 11 + random() * 3.5;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.82 };
  });
  // Broken faces round a flat top that leans to the light.
  const top = rim.map(({ x, y }) => ({ x: x * 0.5 - 1.6, y: y * 0.46 - 2.6 }));
  rim.forEach((p, i) => {
    const j = (i + 1) % corners,
      face = path([p, rim[j], top[j], top[i]]),
      lit = -(p.x + rim[j].x) * 0.013 - (p.y + rim[j].y) * 0.02;
    ctx.fillStyle = tone(m.stone, 0.42 + lit);
    ctx.fill(face);
    line(ctx, face, tone(m.stone, 0.12, 0.55), 0.8);
  });
  ctx.fillStyle = linear(ctx, { x: -6, y: -8 }, { x: 6, y: 3 }, [
    [0, tone(m.stone, 1)],
    [1, tone(m.stone, 0.62)],
  ]);
  ctx.fill(path(top));
  if (n % 2 === 0) {
    const vein = path(
      [
        { x: -9, y: 2 },
        { x: -3, y: -1 },
        { x: 1, y: 3 },
        { x: 9, y: 0 },
      ],
      false,
    );
    line(ctx, vein, tone(m.amber, 0.3), 3.4);
    line(ctx, vein, tone(m.amber, 0.9), 1.7);
  }
  line(ctx, path([rim[3], rim[4], rim[5]], false), alpha("#fff4e0", 0.35), 1);
}
