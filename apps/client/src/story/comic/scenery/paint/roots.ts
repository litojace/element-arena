/**
 * The Roots' pictures (docs/story-scenery.md; the finale), painted whole by
 * scripts/story-paint:
 *
 * - `roots-hall`: the cavern under the Raid Coliseum, opaque: the Spire's
 *   foot in the roots' grip, the Long Root winding down to the floor in the
 *   west, the Nest and the Old Garden in the east, the middle left clear
 *   for the cast (vale-frame.ts CAST);
 * - `roots-shade`: the shadows its light throws, laid over it, as strong as
 *   the light burns.
 *
 * Its one light is never painted in: the comic draws it, and turns it down
 * and up (docs/story/finale.md, panels 4 to 18).
 */
import { FRAME } from "../vale-frame";
import { hall, hallShade } from "./roots-cavern";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;

export const ROOTS_SET = {
  id: "roots",
  pictures: {
    "roots-hall": {
      w: W,
      h: H,
      opaque: true,
      scale: DEN_SCALE,
      paint: (c) => hall(c),
    },
    // Soft: half the hall's pixels a unit look the same.
    "roots-shade": {
      w: W,
      h: H,
      scale: DEN_SCALE / 2,
      paint: (c) => hallShade(c),
    },
  },
} satisfies ScenerySet;
