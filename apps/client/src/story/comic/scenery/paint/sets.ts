/**
 * Every place's painted pictures. A new place is a painter file of its own
 * (`<id>.ts`) and one line here (docs/story-comics.md). Never loaded by the
 * game: it shows the pictures.
 */
import type { ScenerySet } from "./scene-picture";
import { COILWORKS_SET } from "./coilworks";
import { COILWORKS_FLOOR_SET } from "./coilworks-floor";
import { COILWORKS_STOP_SET } from "./coilworks-stop";
import { COILWORKS_STREET_SET } from "./coilworks-street";
import { CONDUCTOR_RING_SET } from "./conductor-ring";
import { NEON_ROOF_SET } from "./neon-roof";
import { SWITCHYARD_SET } from "./switchyard";
import { VALE_SET } from "./vale";

export const SCENERY_SETS: readonly ScenerySet[] = [
  VALE_SET,
  COILWORKS_SET,
  COILWORKS_STREET_SET,
  COILWORKS_STOP_SET,
  COILWORKS_FLOOR_SET,
  NEON_ROOF_SET,
  SWITCHYARD_SET,
  CONDUCTOR_RING_SET,
];
