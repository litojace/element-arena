/**
 * Laid over the Flats (chapter 2, panel 2; the place is modeled,
 * scripts/comic-blender), painted by scripts/story-paint:
 * `shallows-column`, the water over the idol.
 */
import { COLUMN_SIZE, column } from "./shallows-waves";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

export const SHALLOWS_WRECK_SET = {
  id: "shallows-wreck",
  pictures: {
    "shallows-column": { ...COLUMN_SIZE, scale: DEN_SCALE, paint: column },
  },
} satisfies ScenerySet;
