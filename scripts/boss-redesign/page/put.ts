import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import type { Pt } from "../../../apps/client/src/boss-redesign/kit/view";

/** Paint something at a point, turned and sized. */
export function put(
  ctx: Ctx,
  at: Pt,
  turn: number,
  size: number,
  paint: () => void,
) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(turn);
  ctx.scale(size, size);
  paint();
  ctx.restore();
}
