// What is left of him: the ink has run out over the floor, and in it lies his
// moon. (0, 0) is the floor under the pot, which the battle draws over it.
import type { Ctx } from "../kit/brush";
import type { Materials } from "../inkpurr/palette";
import { paintCrescent } from "./crescent";
import { paintPool } from "./pool";
import { SIZE } from "./seat";

export function paintLeft(ctx: Ctx, m: Materials) {
  ctx.save();
  ctx.scale(1.9, 1.9);
  paintPool(ctx, m);
  ctx.restore();
  ctx.save();
  ctx.translate(108, 8);
  ctx.scale(SIZE, 0.72 * SIZE);
  paintCrescent(ctx, { x: 0, y: 0 }, 26, -2.2);
  ctx.restore();
}
