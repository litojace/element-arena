// The game's colors (0xrrggbb) as the sculptures' shaders write them.
import type { Sculpture } from "./sculptor";

const parts = (hex: number) =>
  [16, 8, 0].map((shift) => ((hex >> shift) & 255) / 255);
export const color = (hex: number) =>
  `vec3(${parts(hex)
    .map((v) => v.toFixed(3))
    .join(",")})`;
/** An outline in one of them. */
export const outline = (hex: number, alpha: number): Sculpture["ink"] => {
  const [r, g, b] = parts(hex);
  return [r, g, b, alpha];
};
