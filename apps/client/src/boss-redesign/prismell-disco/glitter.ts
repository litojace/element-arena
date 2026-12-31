// Party glitter on its cheeks: a few gold glints beside each blush.
import type { Ctx } from "../kit/brush";
import { LINE, GOLD } from "./palette";
import { onHead } from "./solids";

/** Out from its nose and up from the head's middle, and how big. */
const GLINTS: [out: number, up: number, size: number][] = [
  [23, 1.5, 3.6],
  [30, 4.5, 2.7],
];
/** A four-pointed star about its middle. */
function star(r: number) {
  const p = new Path2D(),
    waist = r * 0.2;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      next = a + Math.PI / 4;
    p.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    p.lineTo(Math.cos(next) * waist * 1.4, Math.sin(next) * waist * 1.4);
  }
  p.closePath();
  return p;
}
export function paintGlitter(ctx: Ctx, view: number) {
  // In profile the mouth lies on that cheek, and the blush behind it.
  if (view === 2) return;
  for (const side of [1, -1])
    for (const [out, up, size] of GLINTS) {
      const { x, y, facing, wide } = onHead(view, out * side, up);
      if (facing < 0.3) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(Math.max(0.7, wide), 1);
      ctx.lineJoin = "round";
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1.1;
      ctx.globalAlpha = 0.55;
      ctx.stroke(star(size));
      ctx.globalAlpha = 1;
      ctx.fillStyle = GOLD[2];
      ctx.fill(star(size));
      ctx.restore();
    }
}
