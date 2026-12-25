import { shape, type G, type Pt } from "./aura-kit";
import { corners } from "./round";

/** The Founder's own colors: midnight indigo and platinum (tokens.css,
 *  --founder and --founder-deep), and the warm gold of a lamp. */
export const INDIGO = {
  ink: 0x171b45,
  deep: 0x2b3480,
  shade: 0x3f4aa6,
  base: 0x5f6dd6,
  main: 0x8c9bff,
  lit: 0xb9c3ff,
};
export const PLATINUM = {
  ink: 0x3a4270,
  shade: 0x929dcb,
  base: 0xc9d1ec,
  lit: 0xeef2fb,
  gleam: 0xffffff,
};
export const LAMP = {
  ink: 0x8a4b12,
  deep: 0xf2a53a,
  base: 0xffd36b,
  core: 0xfffbe2,
};

/** Half a heart's edge, 1 to each side, from its dip on top to its point. It
 *  is filled as two halves: each is convex, the whole is not. */
const HALF = [
  [0, -0.48],
  [0.22, -0.78],
  [0.52, -0.88],
  [0.82, -0.72],
  [1, -0.38],
  [0.94, 0],
  [0.68, 0.4],
  [0.32, 0.78],
  [0, 1.05],
] as const;
/** Every other corner: enough where it is a few pixels across. */
const FEW = HALF.filter((_, i) => i % 2 === 0);

/** A heart round `p`, `r` to each side, `wide` of that as it turns away. */
export function heart(g: G, p: Pt, r: number, color: number, wide = 1) {
  const edge = corners(g, 1) > 1 || r > 5 ? HALF : FEW;
  for (const side of [-1, 1])
    shape(
      g,
      // Each half reaches a hair over the middle: no line down the heart.
      edge.map(([x, y]) => ({
        x: p.x + side * (x || -0.06) * r * wide,
        y: p.y + y * r,
      })),
      color,
    );
}
