/**
 * The colour of night over a place painted by day: multiplied over it, from
 * the top of the frame down. One night for every place, so that two pages of
 * the same night agree.
 */
import { FRAME } from "../vale-frame";
import { css, type Ctx, type RGB } from "./brush";

export const NIGHT_WASH: readonly [RGB, RGB] = [
  [96, 122, 188],
  [60, 78, 138],
];

/** Lays a colour over the whole frame, multiplied, from its top to its foot. */
export function washOver(c: Ctx, [top, foot]: readonly [RGB, RGB]) {
  c.save();
  c.globalCompositeOperation = "multiply";
  const g = c.createLinearGradient(0, 0, 0, FRAME.h);
  g.addColorStop(0, css(top));
  g.addColorStop(1, css(foot));
  c.fillStyle = g;
  c.fillRect(0, 0, FRAME.w, FRAME.h);
  c.restore();
}
