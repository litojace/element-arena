// A twin's brow: a short thick stroke, thickest in its middle.
import {
  ribbon,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import type { Pt } from "../../../../apps/client/src/boss-redesign/kit/view";

/** `cross`: above zero its inner end is high (eager), below it is low. */
export function paintBrow(
  ctx: Ctx,
  spot: Pt,
  side: number,
  color: string,
  cross: number,
) {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.scale(side, 1);
  ctx.rotate(cross);
  ctx.fillStyle = color;
  ctx.fill(
    ribbon(
      Array.from({ length: 13 }, (_, i) => {
        const t = i / 6 - 1;
        return { x: t * 11, y: t * t * 3.4, w: 0.7 + 2 * Math.sqrt(1 - t * t) };
      }),
    ),
  );
  ctx.restore();
}
