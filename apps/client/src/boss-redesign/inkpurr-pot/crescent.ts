// The crescent moon his tail pours up into.
import { dot, inside, line, radial, type Ctx } from "../kit/brush";
import { mix } from "../kit/color";
import type { Pt } from "../kit/view";
import { LINE } from "./palette";

/** The crescent, round the origin, `r` out; its horns point along +x. */
export const crescentOf = (r: number) => {
  const p = new Path2D();
  p.arc(0, 0, r, -0.78, 0.78, true);
  p.arc(r * 0.52, 0, r * 0.73, 1.3, -1.3, false);
  p.closePath();
  return p;
};
export function paintCrescent(ctx: Ctx, at: Pt, r: number, turn: number) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(turn);
  const shape = crescentOf(r);
  line(ctx, shape, LINE, 5);
  ctx.fillStyle = radial(ctx, { x: r * 0.3, y: 0 }, r * 1.5, [
    [0, "#fffbe0"],
    [0.45, "#ffe680"],
    [0.75, "#ffc637"],
    [1, "#ef9a1a"],
  ]);
  ctx.fill(shape);
  inside(ctx, shape, () => {
    // The last of the tail runs on along its outer edge, turning to gold.
    const from = Math.PI / 2 - turn;
    for (let i = 0; i <= 26; i++) {
      const t = i / 26,
        a = from + 0.35 - t * 1.7,
        size = r * (0.24 * (1 - t) ** 0.8 + 0.02);
      dot(
        ctx,
        Math.cos(a) * r,
        Math.sin(a) * r,
        size,
        size,
        mix("#2a1470", "#d8763a", t, 0.85 * (1 - t) + 0.05),
      );
    }
    line(ctx, shape, "rgba(255,252,225,0.85)", 2.4);
  });
  ctx.restore();
}
