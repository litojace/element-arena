// Tidelotl's cheeks: one clean round of color each, laid on its skin after
// everything else in it, so no ripple, speckle or deeper water muddies it.
import { dot, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import { unit, vec } from "../kit/view";
import type { Materials } from "./palette";
import { skinAlong } from "./place";
import { CHEEK, HEAD_VIEWS } from "./shape";

/** Flatter than round, and how much of the way out it is one color. */
const FLAT = 0.74,
  WHOLE = 0.6;

export function paintCheeks(ctx: Ctx, view: number, m: Materials) {
  const V = HEAD_VIEWS[view];
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  for (const side of [1, -1]) {
    const { p, n } = skinAlong(
        unit(vec(CHEEK.at.x * side, CHEEK.at.y, CHEEK.at.z)),
      ),
      facing = V.turn(n).z;
    if (facing < 0.05) continue;
    const { x, y } = V.at(p),
      long = CHEEK.r * Math.max(0.4, facing);
    wash(
      ctx,
      x,
      y,
      long,
      CHEEK.r * FLAT,
      alpha(m.blush, 0.78),
      alpha(m.blush, 0),
      0,
      WHOLE,
    );
    dot(ctx, x - long * 0.3, y - 7, long * 0.2, 2.6, alpha(m.gleam, 0.5), -0.3);
  }
  ctx.restore();
}
