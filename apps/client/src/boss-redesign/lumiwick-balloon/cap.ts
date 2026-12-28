// The gold cap that closes its top, and the pennant that flies from it.
import { dot, inside, line, linear, type Ctx } from "../kit/brush";
import { lerp } from "../kit/color";
import { DEG, vec, viewAt } from "../kit/view";
import { ball, flow, type Field } from "../own-kit/field";
import { litIn, metal } from "../own-kit/light";
import { paintField } from "../own-kit/march";
import { BRASS, LINE, STREAMER } from "./palette";

const VIEW = viewAt(0, 0, 10 * DEG);
/** About the middle of its brim: a flat crown valve, and the socket its pole is in. */
const CAP: Field = flow([
  [ball(vec(0, 0, 0), vec(37, 6.5, 37)), 0.1],
  [ball(vec(0, 6, 0), vec(8, 6, 8)), 2],
]);
export function paintCap(ctx: Ctx) {
  const lit = litIn(VIEW);
  paintField(ctx, CAP, VIEW, (hit) => metal(BRASS, hit, lit(hit, CAP)));
}
/** From the brim's middle to the top of the socket, where the pole stands. */
export const KNOB = 11;
export const POLE = 27;
/** Its flag: half as high as it is at the pole, and at its two points; how long. */
const FLAG = { half: 9, points: 6.5, long: 42, notch: 13 };
/** A marshmallow on it: how far along the flag, and half its size. */
const EMBLEM = { at: 0.34, half: 4.6 };
/** How many drawings its flutter has. */
export const FLUTTERS = 4;
const STEPS = 14;
/** About the foot of its pole; a wave runs out along the cloth to its two points. */
export function paintPennant(ctx: Ctx, beat: number) {
  const { half, points, long, notch } = FLAG,
    pole = new Path2D(),
    wave = (s: number) =>
      Math.sin((beat / FLUTTERS - s * 0.8) * Math.PI * 2) * 3.4 * s,
    on = (s: number, side: number) => ({
      x: 1.5 + s * long,
      y: -POLE + half + side * lerp(half, points, s) + wave(s),
    }),
    edge = (side: 1 | -1) =>
      Array.from({ length: STEPS + 1 }, (_, i) => on(i / STEPS, side));
  pole.moveTo(0, 2);
  pole.lineTo(0, -POLE);
  line(ctx, pole, LINE, 6.4);
  line(ctx, pole, "#e2a02a", 2.8);
  const flag = new Path2D();
  for (const p of [...edge(-1), on(1 - notch / long, 0), ...edge(1).reverse()])
    flag.lineTo(p.x, p.y);
  flag.closePath();
  line(ctx, flag, LINE, 4.2);
  // The red of its ribbons, apart from the gold cap, and on it what it loves.
  inside(ctx, flag, () => {
    ctx.fillStyle = linear(
      ctx,
      { x: 0, y: -POLE },
      { x: 6, y: -POLE + half * 2.2 },
      [
        [0, STREAMER[3]],
        [0.45, STREAMER[2]],
        [1, STREAMER[1]],
      ],
    );
    ctx.fillRect(-4, -POLE - 12, long + 12, half * 2 + 24);
    const { x, y } = on(EMBLEM.at, 0);
    ctx.beginPath();
    ctx.roundRect(
      x - EMBLEM.half,
      y - EMBLEM.half,
      EMBLEM.half * 2,
      EMBLEM.half * 2,
      2.4,
    );
    ctx.fillStyle = "#fff5dc";
    ctx.fill();
  });
  dot(ctx, 0, -POLE - 1, 4.4, 4.4, LINE);
  dot(ctx, 0, -POLE - 1, 3, 3, "#fff0b0");
}
