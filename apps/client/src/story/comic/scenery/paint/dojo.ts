/**
 * The Dojo's picture that is only light (docs/story-scenery.md; chapter 5's
 * panel 5): `dojo-glow`, the light over the roofs, on its own so it can
 * breathe. The deck and what lies beyond it are modeled
 * (scripts/comic-blender/dojo).
 */
import { DOJO_BOXES } from "../dojo-places";
import { eastGlow } from "./dojo-garden";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

export const DOJO_SET = {
  id: "dojo",
  pictures: {
    "dojo-glow": {
      w: DOJO_BOXES.glow.w,
      h: DOJO_BOXES.glow.h,
      scale: DEN_SCALE,
      paint: (c) => eastGlow(c, DOJO_BOXES.glow.w, DOJO_BOXES.glow.h),
    },
  },
} satisfies ScenerySet;
