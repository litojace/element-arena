// The gold cap that closes its top, and the pennant that flies from it.
import { dot, line, linear, type Ctx } from "../kit/brush";
import { DEG, vec, viewAt } from "../kit/view";
import { ball, flow, type Field } from "../own-kit/field";
import { litIn, metal } from "../own-kit/light";
import { paintField } from "../own-kit/march";
import { BRASS, HEM, LINE } from "./palette";

const VIEW = viewAt(0, 0, 10 * DEG);
/** About the middle of its brim: a dish, a step, and the knob its post is in. */
const CAP: Field = flow([
  [ball(vec(0, 0, 0), vec(37, 7.5, 37)), 0.1],
  [ball(vec(0, 7, 0), vec(21, 8, 21)), 4],
  [ball(vec(0, 17, 0), vec(8, 7.5, 8)), 4],
]);
export function paintCap(ctx: Ctx) {
  const lit = litIn(VIEW);
  paintField(ctx, CAP, VIEW, (hit) => metal(BRASS, hit, lit(hit, CAP)));
}
/** From the brim's middle to the top of the knob, where the pennant stands. */
export const KNOB = 21;
export const POST = 18;
/** Half the flag's height at the post: it hangs from the knob to the top. */
const FLAG = 9;
/** How many drawings its flutter has. */
export const FLUTTERS = 4;
/** About the foot of its post; a wave runs out along the cloth. */
export function paintPennant(ctx: Ctx, beat: number) {
  const post = new Path2D(),
    wave = (s: number) =>
      Math.sin((beat / FLUTTERS - s * 0.8) * Math.PI * 2) * 4.2 * s;
  post.moveTo(0, 2);
  post.lineTo(0, -POST);
  line(ctx, post, LINE, 6.4);
  line(ctx, post, "#e2a02a", 2.8);
  const flag = new Path2D(),
    LONG = 42,
    STEPS = 14,
    edge = (side: 1 | -1) =>
      Array.from({ length: STEPS + 1 }, (_, i) => {
        const s = i / STEPS;
        return {
          x: 1.5 + s * LONG,
          y: -POST + FLAG + side * FLAG * (1 - s) + wave(s),
        };
      });
  for (const p of [...edge(-1), ...edge(1).reverse()]) flag.lineTo(p.x, p.y);
  flag.closePath();
  line(ctx, flag, LINE, 4.2);
  ctx.fillStyle = linear(
    ctx,
    { x: 0, y: -POST },
    { x: 8, y: -POST + FLAG * 2.4 },
    [
      [0, "#fff2ae"],
      [0.45, HEM],
      [1, "#e08a1e"],
    ],
  );
  ctx.fill(flag);
  dot(ctx, 0, -POST - 1, 4.4, 4.4, LINE);
  dot(ctx, 0, -POST - 1, 3, 3, "#fff0b0");
}
