import type { MarkLook } from "../mark";
import { WAYS, lay, softPatch, splash } from "../shapes";

const NIGHT = 0x1a1030;

/** Shadow or ink ran out on the floor, and goes up into the air again. */
export const STAIN: MarkLook = {
  life: 2.2,
  paint(g, { x, y, r, seed, k, alpha, plain }) {
    const way = seed % WAYS,
      size = Math.round(r),
      left = plain ? 1 : 1 - 0.3 * k;
    lay(
      g,
      `stain:${size}:${way}`,
      { x, y },
      0.5 * alpha,
      (g, a) => splash(g, r, way * 47, NIGHT, a),
      left,
    );
    if (!plain)
      lay(
        g,
        `stain-deep:${size}:${way}`,
        { x, y },
        alpha,
        (g, a) => softPatch(g, r * 0.5, way * 73, NIGHT, 0.4, a),
        left,
      );
  },
};
