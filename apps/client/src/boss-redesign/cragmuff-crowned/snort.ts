// One breath of the puff he blows through his nose: a small round cloud, lit
// from above. Three in a row make the puff (../cragmuff/temper.ts).
import { radial, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";

const LUMPS = [
  [-5, 1.5, 8],
  [5, 1, 8.5],
  [0, -3, 9],
  [0, 3, 8],
];
/** How far it reaches from its middle. */
export const SNORT = 13.5;

export function paintSnort(ctx: Ctx, light: string, shade: string) {
  const cloud = (color: string, down: number, strong: number) => {
    for (const [x, y, r] of LUMPS) {
      ctx.fillStyle = radial(ctx, { x, y: y + down }, r, [
        [0, alpha(color, strong)],
        [0.55, alpha(color, strong * 0.85)],
        [1, alpha(color, 0)],
      ]);
      ctx.beginPath();
      ctx.arc(x, y + down, r, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  cloud(shade, 2, 0.35);
  cloud(light, 0, 0.8);
}
