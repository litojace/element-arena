import { flat, line } from "../../../champion-redesign/kit";
import type { Drape } from "../drape";
import type { Fabric } from "../fabric";

/**
 * Leather scales sewn on in rows that overlap like roof tiles, each a rounded
 * tongue: a row hides the stitches of the one under it.
 */
export const scales = (
  on: Drape,
  {
    from,
    to,
    rows,
    count,
  }: { from: number; to: number; rows: number; count: number },
  { base, light, deep }: Fabric,
  accent?: string,
) => {
  const tall = (to - from) / rows;
  // From the hem up, so that each row lies over the one below.
  return Array.from({ length: rows }, (_, i) => rows - 1 - i)
    .map((row) => {
      const v = from + row * tall,
        half = 1 / count,
        shift = row % 2 ? half : 0;
      const tongue = Array.from({ length: count + 1 }, (_, i) => {
        const u = -1 + (i * 2) / count + shift;
        const clamp = (at: number) => Math.max(-1, Math.min(1, at)),
          a = on.spot(clamp(u - half), v),
          b = on.spot(clamp(u + half), v),
          foot = tall * 1.36,
          p = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
        return `M${p(a.x, a.y - 1)}V${(a.y + foot * 0.56).toFixed(1)}Q${p((a.x + b.x) / 2, (a.y + b.y) / 2 + foot * 1.42)} ${p(b.x, b.y + foot * 0.56)}V${(b.y - 1).toFixed(1)}Z`;
      }).join("");
      return (
        flat(tongue, accent && row % 3 === 1 ? accent : base) +
        line(tongue, deep, 1.2, 0.85) +
        `<g transform="translate(-.6 -1.1)">${line(tongue, light, 0.7, 0.4)}</g>`
      );
    })
    .join("");
};
