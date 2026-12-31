import { dot, line, type Pt } from "../../../../champion-redesign/kit";

/** Plum blossoms (maehwa) as an ink painter sets them down: five round petals, an open one or a bud. */
export interface PlumInk {
  petal: string;
  lit: string;
  heart: string;
}
export const plumBlossom = (
  [x, y]: Pt,
  r: number,
  { petal, lit, heart }: PlumInk,
  turn = 0,
) =>
  [0, 1, 2, 3, 4]
    .map((i) => {
      const a = ((i * 72 + turn - 90) * Math.PI) / 180,
        [px, py] = [
          +(x + Math.cos(a) * r * 0.62).toFixed(1),
          +(y + Math.sin(a) * r * 0.62).toFixed(1),
        ];
      return (
        dot(px, py, r * 0.5, r * 0.5, petal) +
        dot(
          +(px - r * 0.1).toFixed(1),
          +(py - r * 0.14).toFixed(1),
          r * 0.24,
          r * 0.2,
          lit,
          0.8,
        )
      );
    })
    .join("") + dot(x, y, r * 0.24, r * 0.24, heart);
export const plumBud = ([x, y]: Pt, r: number, { petal, lit }: PlumInk) =>
  dot(x, y, r, r, petal) +
  dot(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4, lit, 0.8);
export const twig = (d: string, wide: number, wood: string) =>
  line(d, wood, wide);
