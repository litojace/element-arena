// A piece painted already in the color the battle would tint it: what is
// painted after it (lights in its skin) keeps its own color.
import type { Ctx } from "./brush";
import type { Rgb } from "./color";

const over = (c: number, stain: number) => Math.round((c * stain) / 255);

/** Multiply what is painted so far by a color, as the battle's tint does. */
export function stain(ctx: Ctx, color: Rgb) {
  const { width, height } = ctx.canvas,
    image = ctx.getImageData(0, 0, width, height),
    d = image.data;
  for (let i = 0; i < d.length; i++)
    if (i % 4 < 3) d[i] = over(d[i], color[i % 4]);
  ctx.putImageData(image, 0, 0);
}
/** One color seen through another, in hex. */
export const stained = (hex: string, color: Rgb) =>
  `#${[1, 3, 5]
    .map((at, i) =>
      over(parseInt(hex.slice(at, at + 2), 16), color[i])
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
