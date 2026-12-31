/**
 * Laid over Driftdock's boardwalk (chapter 2, panels 3 to 4a; the place is
 * modeled, scripts/comic-blender/driftdock), painted by scripts/story-paint:
 * `shallows-spray`, thrown water, near.
 */
import { SPRAY_SIZE, spray } from "./shallows-tide";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

export const SHALLOWS_DOCK_SET = {
  id: "shallows-dock",
  pictures: {
    "shallows-spray": { ...SPRAY_SIZE, scale: DEN_SCALE, paint: spray },
  },
} satisfies ScenerySet;
