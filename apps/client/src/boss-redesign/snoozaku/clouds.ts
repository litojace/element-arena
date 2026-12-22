// The dream clouds round Snoozaku, the storm they turn to when it is angry,
// and the spark that flickers in one.
import { inside, line, through, wash, type Ctx } from "../kit/brush";
import { alpha, tone, type Ramp } from "../kit/color";
import type { Box } from "./body";
import type { Materials } from "./palette";
import { sparkle } from "./stars";

export const CLOUD_BOX: Box = [-32, -26, 32, 30];
type Lump = [x: number, y: number, r: number];
const LUMPS: Lump[][] = [
  [
    [-13, 5, 8],
    [-5, -3, 10.5],
    [7, -4, 11],
    [15, 4, 8.5],
    [2, 7, 9],
  ],
  [
    [-14, 4, 8.5],
    [-3, -5, 11.5],
    [10, 0, 9.5],
    [16, 6, 7],
    [0, 7, 9],
  ],
];
const shapeOf = (lumps: Lump[]) => {
  const p = new Path2D();
  for (const [x, y, r] of lumps) {
    p.moveTo(x + r, y);
    p.arc(x, y, r, 0, Math.PI * 2);
  }
  return p;
};
function puffs(ctx: Ctx, lumps: Lump[], ramp: Ramp, sun: string) {
  const shape = shapeOf(lumps);
  ctx.fillStyle = tone(ramp, 0.42);
  ctx.fill(shape);
  inside(ctx, shape, () => {
    for (const [x, y, r] of [...lumps].sort((a, b) => a[1] - b[1])) {
      wash(
        ctx,
        x + 1.5,
        y + r * 0.55,
        r * 1.05,
        r * 0.8,
        tone(ramp, 0.05, 0.6),
        tone(ramp, 0.05, 0),
      );
      wash(
        ctx,
        x - r * 0.25,
        y - r * 0.3,
        r * 0.95,
        r * 0.85,
        tone(ramp, 0.98, 0.95),
        tone(ramp, 0.98, 0),
      );
      wash(
        ctx,
        x - r * 0.55,
        y - r * 0.5,
        r * 0.5,
        r * 0.45,
        alpha(sun, 0.55),
        alpha(sun, 0),
      );
    }
  });
}
export function paintCloud(ctx: Ctx, i: number, m: Materials) {
  puffs(ctx, LUMPS[i], m.cloud, m.sun);
  sparkle(ctx, 2, 2, 6.5, m.gold[2]);
}
export const paintStorm = (ctx: Ctx, i: number, m: Materials) =>
  puffs(ctx, LUMPS[i], m.storm, m.iris[3]);
/** A little fork of light under the cloud, and the cloud lit from inside. */
export function paintSpark(ctx: Ctx, m: Materials) {
  wash(ctx, 2, 3, 19, 14, alpha(m.iris[3], 0.85), alpha(m.iris[3], 0));
  const fork = through([
      { x: 3, y: -3 },
      { x: -3, y: 6 },
      { x: 4, y: 8 },
      { x: -3, y: 21 },
    ]),
    bolt = new Path2D();
  bolt.moveTo(5, -5);
  bolt.lineTo(-3, 7);
  bolt.lineTo(2, 7);
  bolt.lineTo(-3, 22);
  bolt.lineTo(9, 3.5);
  bolt.lineTo(3.5, 3.5);
  bolt.lineTo(9, -5);
  bolt.closePath();
  line(ctx, fork, alpha(m.spark, 0.35), 9);
  ctx.fillStyle = m.spark;
  ctx.fill(bolt);
  line(ctx, bolt, m.gleam, 0.9);
}
