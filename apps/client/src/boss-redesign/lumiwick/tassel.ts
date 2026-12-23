// What hangs from its open hem: a gold bead and a tassel of red silk, or of
// gold thread on a gilded one.
import { alpha, seeded, tone } from "../kit/color";
import { line, linear, through, type Ctx } from "../kit/brush";
import { bead, type Box } from "./lantern";
import type { Materials } from "./palette";
import { TASSEL_LONG } from "./shape";

export const TASSEL_BOX: Box = [-28, -8, 28, TASSEL_LONG + 10];

export function paintTassel(ctx: Ctx, m: Materials, gilded: boolean) {
  const silk = gilded ? m.gold : m.thread;
  const cord = new Path2D();
  cord.moveTo(0, -2);
  cord.lineTo(0, 6);
  line(ctx, cord, tone(m.gold, 0.7), 2.2);
  const roll = seeded(41),
    threads = 46;
  // The back threads first and darkest.
  for (let i = 0; i < threads; i++) {
    const k = roll() * 2 - 1,
      front = i / threads,
      end = TASSEL_LONG - 5 * k * k - roll() * 7,
      bend = 3.4 * Math.sin(k * 2 + 1);
    line(
      ctx,
      through([
        { x: k * 3.2, y: 19 },
        { x: k * 7, y: 28 },
        { x: k * 9.5 + bend, y: 40 },
        { x: k * 12.5 + bend * 0.2, y: end },
      ]),
      tone(silk, 0.1 + 0.7 * front - 0.25 * Math.max(0, k)),
      1.9,
    );
  }
  bead(ctx, 0, 10, 6.4, m.gold);
  // A collar binds the threads.
  const collar = new Path2D();
  collar.roundRect(-5.4, 15.6, 10.8, 6, 2.4);
  ctx.fillStyle = linear(ctx, { x: -5.4, y: 0 }, { x: 5.4, y: 0 }, [
    [0, tone(m.gold, 0.4)],
    [0.3, tone(m.gold, 0.95)],
    [1, tone(m.gold, 0.2)],
  ]);
  ctx.fill(collar);
  line(ctx, collar, alpha(m.line, 0.7), 0.9);
}
