// A small cloud of steam: three soft lumps lit from above.
import { alpha } from "./color";
import { wash, type Ctx } from "./brush";

const LUMPS = [
  [-6, 2.5, 8.5],
  [6.5, 1.5, 8],
  [0, -3.5, 10],
];
export function paintPuff(ctx: Ctx, light: string, shade: string) {
  for (const [x, y, r] of LUMPS)
    wash(ctx, x + 1, y + 3, r, r * 0.9, alpha(shade, 0.55), alpha(shade, 0));
  for (const [x, y, r] of LUMPS)
    wash(ctx, x, y, r, r * 0.92, alpha(light, 0.8), alpha(light, 0));
}
