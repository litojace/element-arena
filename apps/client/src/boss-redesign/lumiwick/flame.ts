// The flame on its crown, in a few shapes it licks between, and the embers
// that come off it.
import { alpha } from "../kit/color";
import { ribbon, wash, type Ctx, type Node } from "../kit/brush";
import type { Box } from "./lantern";
import type { Materials } from "./palette";

export const FLAME_BOX: Box = [-34, -82, 34, 14];
export const EMBER_BOX: Box = [-9, -9, 9, 9];
export const FLAMES = [0, 1, 2];

interface Tongue {
  x: number;
  tall: number;
  wide: number;
  /** How it bends on its way up, and which way its tip curls. */
  sway: number;
  curl: number;
}
/** The same three tongues, a moment apart: they pass into each other softly. */
const SHAPES: Tongue[][] = [0, 1, 2].map((n) => {
  const turn = (n * Math.PI * 2) / 3,
    swing = Math.sin(turn),
    reach = Math.cos(turn);
  return [
    { x: -8, tall: 34 + 5 * swing, wide: 7, sway: -5, curl: -7 - 2 * reach },
    { x: 8.5, tall: 30 - 5 * swing, wide: 6.5, sway: 5, curl: 9 + 2 * reach },
    {
      x: 0,
      tall: 67 + 3 * reach,
      wide: 13.5,
      sway: -7 + 2.5 * swing,
      curl: 12 + 3 * reach,
    },
  ];
});
/** One tongue at `size` of itself: round at its foot, thin at its tip. */
function tongue(t: Tongue, size: number): Path2D {
  const nodes: Node[] = Array.from({ length: 25 }, (_, i) => {
    const s = i / 24,
      // Every size runs up the same line, so the hot heart stays inside.
      up = s * size;
    return {
      x: t.x + t.sway * Math.sin(up * Math.PI * 1.5) + t.curl * up ** 3,
      y: 4 - up * t.tall,
      w:
        t.wide *
        size *
        Math.pow(Math.sin(Math.PI * (0.2 + 0.8 * s)), 0.8) *
        (1 - 0.35 * s),
    };
  });
  return ribbon(nodes);
}
export function paintFlame(ctx: Ctx, shape: number, m: Materials) {
  wash(ctx, 0, -20, 26, 34, alpha(m.fire[1], 0.4), alpha(m.fire[1], 0));
  for (const [size, color] of [
    [1, m.fire[0]],
    [0.93, m.fire[1]],
    [0.8, m.fire[2]],
    [0.62, m.fire[3]],
    [0.4, m.fire[4]],
  ] as const)
    for (const t of SHAPES[shape]) {
      ctx.fillStyle = color;
      ctx.fill(tongue(t, size));
    }
  wash(ctx, 0, 1, 10, 7, alpha(m.fire[4], 0.95), alpha(m.fire[4], 0));
}
export function paintEmber(ctx: Ctx, m: Materials) {
  wash(ctx, 0, 0, 7.5, 7.5, alpha(m.fire[1], 0.7), alpha(m.fire[1], 0));
  wash(ctx, 0, 0, 3.4, 3.4, alpha(m.fire[4], 1), alpha(m.fire[2], 0.3));
}
