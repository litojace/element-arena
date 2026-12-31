// A puff of smoke from under his lid: the flame he has just gulped.
import { dot, wash, type Ctx } from "../kit/brush";

/** About its middle, drifting off to the right. */
export function paintSmoke(ctx: Ctx) {
  for (const [x, y, r] of [
    [-9, 6, 9],
    [2, -3, 12],
    [13, 3, 8],
  ])
    wash(
      ctx,
      x,
      y,
      r * 1.35,
      r * 1.35,
      "rgba(214,206,238,0.9)",
      "rgba(150,138,196,0)",
      0,
      0.5,
    );
  dot(ctx, -1, -8, 5, 3, "rgba(245,241,255,0.7)", -0.3);
}
