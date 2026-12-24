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
/** How a cloud takes the light, 0 to 1 up its ramp. */
interface Weather {
  ramp: Ramp;
  sun: string;
  /** Under each puff and on its top, and how strongly each shows. */
  under: [level: number, strong: number];
  top: [level: number, strong: number];
  /** How dark the rain in its belly is. */
  rain?: number;
}
function puffs(ctx: Ctx, lumps: Lump[], look: Weather) {
  const { ramp, sun, under, top, rain } = look,
    shape = shapeOf(lumps);
  const lay =
    (at: Lump, dx: number, dy: number, w: number, h: number) =>
    ([level, strong]: [number, number]) =>
      wash(
        ctx,
        at[0] + dx,
        at[1] + dy,
        at[2] * w,
        at[2] * h,
        tone(ramp, level, strong),
        tone(ramp, level, 0),
      );
  ctx.fillStyle = tone(ramp, 0.42);
  ctx.fill(shape);
  inside(ctx, shape, () => {
    for (const at of [...lumps].sort((a, b) => a[1] - b[1])) {
      const [x, y, r] = at;
      lay(at, 1.5, r * 0.55, 1.05, 0.8)(under);
      lay(at, -r * 0.25, -r * 0.3, 0.95, 0.85)(top);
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
    if (rain) wash(ctx, 0, 21, 34, 21, tone(ramp, 0, rain), tone(ramp, 0, 0));
  });
}
export function paintCloud(ctx: Ctx, i: number, m: Materials) {
  puffs(ctx, LUMPS[i], {
    ramp: m.cloud,
    sun: m.sun,
    under: [0.05, 0.6],
    top: [0.98, 0.95],
  });
  sparkle(ctx, 2, 2, 6.5, m.gold[2]);
}
export const paintStorm = (ctx: Ctx, i: number, m: Materials) =>
  puffs(ctx, LUMPS[i], {
    ramp: m.storm,
    sun: m.gleam,
    under: [0.3, 0.5],
    top: [0.97, 0.9],
    rain: 1,
  });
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
