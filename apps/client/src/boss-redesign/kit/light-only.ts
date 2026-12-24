// Turns what is painted into light alone: black becomes clear, so a glow
// painted on black can lie over anything.
import type { Ctx } from "./brush";

export function lightOnly(ctx: Ctx) {
  const { width, height } = ctx.canvas,
    image = ctx.getImageData(0, 0, width, height),
    d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    const top = Math.max(d[i], d[i + 1], d[i + 2]);
    if (top) for (let c = 0; c < 3; c++) d[i + c] = (d[i + c] * 255) / top;
    d[i + 3] = (d[i + 3] * top) / 255;
  }
  ctx.putImageData(image, 0, 0);
}
