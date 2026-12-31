/**
 * Laid over Driftdock in the evening (chapter 2, panel 14; the place and its
 * tea bell are modeled, scripts/comic-blender/driftdock_evening), painted by
 * scripts/story-paint:
 *
 * - `shallows-boat`: Captain Barnacle's own boat, in front of the captain;
 * - `shallows-glow`: a light brightening, for the idol's pearl.
 */
import { bloom, clamp01, fbm, texture, type Ctx } from "./brush";
import { BOAT_SIZE, captainsBoat } from "./shallows-boats";
import { SHALLOWS } from "./shallows-palette";

import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const GLOW_SIZE = { w: 420, h: 420 } as const;
/** A light, round, brightest at its heart, gone before the picture's edge. */
function glow(c: Ctx) {
  const m = GLOW_SIZE.w / 2;
  bloom(c, m, m, m, m, SHALLOWS.pearl, 0.55);
  bloom(c, m, m, m * 0.42, m * 0.42, SHALLOWS.pearl, 0.9);
  texture(c, 0, 0, GLOW_SIZE.w, GLOW_SIZE.h, 1, (x, y) => {
    // Faint rays, uneven, so it shines rather than sits.
    const d = Math.hypot(x - m, y - m) / m;
    const a = Math.atan2(y - m, x - m);
    const ray =
      clamp01(fbm(Math.cos(a) * 4 + 9, Math.sin(a) * 4 + 9, 505, 3) - 0.48) * 3;
    return [...SHALLOWS.pearl, 255 * ray * clamp01(1 - d) ** 2] as [
      number,
      number,
      number,
      number,
    ];
  });
}

export const SHALLOWS_EVENING_SET = {
  id: "shallows-evening",
  pictures: {
    "shallows-boat": {
      ...BOAT_SIZE,
      scale: DEN_SCALE,
      paint: (c) => captainsBoat(c),
    },
    "shallows-glow": { ...GLOW_SIZE, scale: DEN_SCALE, paint: glow },
  },
} satisfies ScenerySet;
