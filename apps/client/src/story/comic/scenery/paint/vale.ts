/**
 * Stonewool Vale's small things, painted whole by scripts/story-paint
 * (docs/story-scenery.md): `vale-birds`, a few birds that glide across the
 * sky, and `burst-near`, the KRUMP panel's clods in the air. The Vale itself
 * is modeled, by day (scripts/comic-blender/trails_end) and by night
 * (vale_night).
 */
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { CLODS_SIZE, clods } from "./vale-ground";
import { BIRDS_SIZE, birds } from "./vale-sky";

export const VALE_SET = {
  id: "vale",
  pictures: {
    "vale-birds": { ...BIRDS_SIZE, paint: birds },
    "burst-near": { ...CLODS_SIZE, scale: DEN_SCALE, paint: clods },
  },
} satisfies ScenerySet;
