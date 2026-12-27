// His weak point: the ink draws back from the lantern, and it burns bare.
import { inside, line, radial, blob, type Ctx } from "../kit/brush";
import { LINE } from "./palette";
import { paintLamp } from "./lamp";
import { LAMP } from "./solids";

/** The battle draws it at this size (boss-inkpurr.ts). */
const DRAWN_AT = 0.6;
export function paintHeart(ctx: Ctx, open: number) {
  ctx.save();
  ctx.scale(1 / DRAWN_AT, 1 / DRAWN_AT);
  // The hole's edge is ink: it runs in lobes.
  const hole = blob(
    Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2,
        r = 1 + 0.07 * Math.sin(a * 3 + 0.8) + 0.05 * Math.sin(a * 5);
      return { x: Math.cos(a) * 31 * r, y: Math.sin(a) * (6 + 30 * open) * r };
    }),
  );
  line(ctx, hole, LINE, 11);
  ctx.fillStyle = radial(ctx, { x: 0, y: 4 }, 42, [
    [0, "#fff6cc"],
    [0.4, "#ffd468"],
    [0.72, "#f58f34"],
    [1, "#a83a34"],
  ]);
  ctx.fill(hole);
  inside(ctx, hole, () => {
    ctx.rotate(LAMP.turn);
    ctx.scale(0.8, 0.8);
    paintLamp(ctx, 1.3);
  });
  // The ink's own edge, lit from inside.
  line(ctx, hole, "#7a2c4a", 3);
  line(ctx, hole, "#ffb45a", 1);
  ctx.restore();
}
