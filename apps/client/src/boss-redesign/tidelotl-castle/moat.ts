// The moat it stands in: a patch of deep water with a rim of foam.
import { inside, line, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";

const RX = 126,
  RY = 33;
const WATER = ["#0b5a70", "#157f92", "#35b4b8", "#8fe9dd"];
export const MOAT_BOX: [number, number, number, number] = [-140, -46, 140, 46];
/** Its rim is never a plain oval: water finds its own way out. */
function shore(k: number) {
  const p = new Path2D();
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2,
      r = k * (1 + 0.035 * Math.sin(a * 5 + 1) + 0.025 * Math.sin(a * 8 + 3));
    p.lineTo(Math.cos(a) * RX * r, Math.sin(a) * RY * r);
  }
  p.closePath();
  return p;
}
export function paintMoat(ctx: Ctx) {
  const edge = shore(1);
  line(ctx, edge, alpha("#0a4a5c", 0.7), 5);
  ctx.fillStyle = WATER[2];
  ctx.fill(edge);
  inside(ctx, edge, () => {
    wash(ctx, 0, 0, RX, RY, WATER[0], alpha(WATER[1], 0), 0, 0.45);
    for (const [k, a] of [
      [0.9, 0.6],
      [0.76, 0.35],
    ])
      line(ctx, shore(k), alpha(WATER[3], a), 1.6);
    wash(
      ctx,
      0,
      -3,
      88,
      21,
      alpha("#06303c", 0.62),
      alpha("#06303c", 0),
      0,
      0.4,
    );
  });
  line(ctx, edge, "#f2fffb", 2.6);
}
