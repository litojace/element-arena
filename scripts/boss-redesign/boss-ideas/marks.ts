// Marks painted over a lit scene: brows, mouths, blush, a puff of breath.
import {
  line,
  ribbon,
  wash,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import { alpha } from "../../../apps/client/src/boss-redesign/kit/color";
import type { Pt } from "../../../apps/client/src/boss-redesign/kit/view";

/** A point `t` of the way along a bent line. */
export const bent = (a: Pt, b: Pt, c: Pt, t: number): Pt => {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * b.x + t * t * c.x,
    y: u * u * a.y + 2 * u * t * b.y + t * t * c.y,
  };
};
/** One brush stroke, thick in its middle and fine at its ends. */
export function stroke(
  ctx: Ctx,
  [a, b, c]: [Pt, Pt, Pt],
  thick: number,
  color: string,
  /** Where along it is thickest. */
  fat = 0.5,
) {
  ctx.fillStyle = color;
  ctx.fill(
    ribbon(
      Array.from({ length: 21 }, (_, i) => {
        const t = i / 20,
          k = t < fat ? t / fat : (1 - t) / (1 - fat);
        return {
          ...bent(a, b, c, t),
          w: thick * Math.sin((k * Math.PI) / 2) ** 0.7 + 0.2,
        };
      }),
    ),
  );
}
export const blush = (
  ctx: Ctx,
  at: Pt,
  rx: number,
  ry: number,
  color = "#ff5f7a",
  strong = 0.5,
) =>
  wash(ctx, at.x, at.y, rx, ry, alpha(color, strong), alpha(color, 0), 0, 0.2);
/** Three short strokes on a cheek, as the raid's bosses blush. */
export function flush(ctx: Ctx, at: Pt, k: number, color: string) {
  const p = new Path2D();
  for (const i of [-1, 0, 1]) {
    p.moveTo(at.x + i * 5 * k + 1.6 * k, at.y - 3.2 * k);
    p.lineTo(at.x + i * 5 * k - 1.6 * k, at.y + 3.2 * k);
  }
  line(ctx, p, color, 1.7 * k);
}
