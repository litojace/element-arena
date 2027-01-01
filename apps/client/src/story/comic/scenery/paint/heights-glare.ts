/**
 * The light far out on the horizon, seen from the Nest's balcony (chapter 4):
 * a picture of its own, so it can brighten.
 */
import { bloom, hex, type Ctx } from "./brush";

/** A cold white. */
const GLARE = hex("#f2f7ff");

/** The light that doesn't set, far out on the horizon: no moon, no star. */
export const GLARE_BOX = { w: 420, h: 220 } as const;
export function glare(c: Ctx) {
  const x = GLARE_BOX.w / 2,
    y = GLARE_BOX.h * 0.56;
  bloom(c, x, y, 200, 90, GLARE, 0.4);
  bloom(c, x, y, 90, 46, GLARE, 0.65);
  // It lies along the edge of the world, and on the clouds before it.
  bloom(c, x, y, 205, 7, GLARE, 0.9);
  bloom(c, x, y + 30, 120, 9, GLARE, 0.35);
  bloom(c, x, y, 30, 20, GLARE, 1);
  bloom(c, x, y, 16, 11, [255, 255, 255], 1);
}
