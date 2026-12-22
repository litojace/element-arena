/**
 * The ground under the Coliseum the finale's last three stages are fought on
 * (docs/story/finale.md: "the same floor"), painted whole by
 * scripts/story-paint: the Roots' hall (roots.ts) looked down on. Trodden
 * earth, the paving of the Coliseum's first floor worn through it, and the
 * hall's roots all round for a wall.
 *
 * Two pictures of one painting: `roots-court-floor`, the court itself,
 * sharp; and `roots-court-world`, everything out to the edges a camera ever
 * sees, softer. `roots-court-stones` is what stands on it in First Tussle's
 * hunt, `roots-court-lights` what wakes as the notes are sung.
 */
import { LIGHT_SHEET } from "../roots-court-lights-frame";
import { ROOTS_WORLD_DENSITY, STONE_SHEET } from "../roots-court-frame";
import { COURT, WORLD, OFF } from "./roots-court-place";
import { courtLights } from "./roots-court-lights";
import { standingStones } from "./roots-court-stones";
import { rootsWorld } from "./roots-court-world";
import { type ScenerySet } from "./scene-picture";

export const ROOTS_COURT_SET = {
  id: "roots-court",
  pictures: {
    "roots-court-floor": {
      w: COURT.w,
      h: COURT.h,
      opaque: true,
      scale: 1.5,
      paint(c) {
        c.translate(-OFF.x, -OFF.y);
        rootsWorld(c);
      },
    },
    "roots-court-world": {
      w: WORLD.w,
      h: WORLD.h,
      opaque: true,
      scale: ROOTS_WORLD_DENSITY,
      paint(c) {
        c.translate(-WORLD.x - OFF.x, -WORLD.y - OFF.y);
        rootsWorld(c);
      },
    },
    "roots-court-stones": {
      ...STONE_SHEET,
      scale: 1.5,
      paint: (c) => standingStones(c, OFF),
    },
    "roots-court-lights": {
      ...LIGHT_SHEET,
      opaque: true,
      paint: (c) =>
        courtLights(c, (on) => {
          on.translate(-OFF.x, -OFF.y);
          rootsWorld(on);
        }),
    },
  },
} satisfies ScenerySet;
