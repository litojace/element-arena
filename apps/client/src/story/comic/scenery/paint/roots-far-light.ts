/**
 * The one small light on the hall's floor, a long way down, seen from the top
 * of the Long Root (docs/story-scenery.md; the finale's panel 4): its pool and
 * itself. A prop, so a panel can put it out.
 */
import { bloom, type Ctx, type RGB } from "./brush";
import type { ScenerySet } from "./scene-picture";

const LAMPLIGHT: RGB = [255, 206, 132];
const GLOW: RGB = [206, 120, 58];

const FAR_LIGHT = { w: 240, h: 130 } as const;
function farLight(c: Ctx) {
  const { w, h } = FAR_LIGHT;
  bloom(c, w / 2, h * 0.7, w * 0.48, h * 0.26, GLOW, 0.6);
  bloom(c, w / 2, h * 0.62, w * 0.2, h * 0.34, LAMPLIGHT, 0.55);
  bloom(c, w / 2, h * 0.6, 15, 15, [255, 244, 214], 1);
}

export const ROOTS_FAR_LIGHT_SET = {
  id: "roots-far-light",
  pictures: {
    "roots-far-light": { ...FAR_LIGHT, paint: farLight },
  },
} satisfies ScenerySet;
