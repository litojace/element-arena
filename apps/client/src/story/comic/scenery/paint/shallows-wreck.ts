/**
 * Laid over the Wreck and the Flats (chapter 2, panels 2, 5 and 6; the places
 * are modeled, scripts/comic-blender), painted by scripts/story-paint:
 *
 * - `shallows-wave` and `shallows-slide`: the tea-time wave, and the same
 *   wave frozen, for a panel to place and fade between;
 * - `shallows-column`: the water over the idol (panel 2).
 */
import { COLUMN_SIZE, WAVE_SIZE, column, slide, wave } from "./shallows-waves";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

export const SHALLOWS_WRECK_SET = {
  id: "shallows-wreck",
  pictures: {
    "shallows-wave": { ...WAVE_SIZE, scale: DEN_SCALE, paint: wave },
    "shallows-slide": { ...WAVE_SIZE, scale: DEN_SCALE, paint: slide },
    "shallows-column": { ...COLUMN_SIZE, scale: DEN_SCALE, paint: column },
  },
} satisfies ScenerySet;
