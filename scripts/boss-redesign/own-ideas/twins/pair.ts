// Both twins side by side, as the large picture shows them.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";

type Paint = (ctx: Ctx, floor?: boolean) => void;
const APART = 97;
export const paired =
  (fizz: Paint, crackle: Paint): Paint =>
  (ctx, floor) => {
    for (const [paint, x] of [
      [fizz, -APART],
      [crackle, APART],
    ] as const) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.scale(0.88, 0.88);
      paint(ctx, floor);
      ctx.restore();
    }
  };
