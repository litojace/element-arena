/**
 * Every place's painted pictures. A new place is a painter file of its own
 * (`<id>.ts`) and one line here (docs/story-comics.md). Never loaded by the
 * game: it shows the pictures.
 */
import type { ScenerySet } from "./scene-picture";
import { SHALLOWS_SET } from "./shallows";
import { SHALLOWS_COURT_SET } from "./shallows-court";
import { SHALLOWS_DOCK_SET } from "./shallows-dock";
import { SHALLOWS_DUSK_SET } from "./shallows-dusk";
import { SHALLOWS_EVENING_SET } from "./shallows-evening";
import { SHALLOWS_MARSH_SET } from "./shallows-marsh";
import { SHALLOWS_NIGHT_SET } from "./shallows-night";
import { SHALLOWS_WRECK_SET } from "./shallows-wreck";
import { VALE_SET } from "./vale";

export const SCENERY_SETS: readonly ScenerySet[] = [
  VALE_SET,
  SHALLOWS_SET,
  SHALLOWS_DOCK_SET,
  SHALLOWS_WRECK_SET,
  SHALLOWS_DUSK_SET,
  SHALLOWS_MARSH_SET,
  SHALLOWS_EVENING_SET,
  SHALLOWS_COURT_SET,
  SHALLOWS_NIGHT_SET,
];
