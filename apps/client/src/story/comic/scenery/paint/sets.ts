/**
 * Every place's painted pictures. A new place is a painter file of its own
 * (`<id>.ts`) and one line here (docs/story-comics.md). Never loaded by the
 * game: it shows the pictures.
 */
import { ROOTS_SET } from "./roots";
import type { ScenerySet } from "./scene-picture";
import { SHALLOWS_SET } from "./shallows";
import { VALE_SET } from "./vale";

export const SCENERY_SETS: readonly ScenerySet[] = [
  VALE_SET,
  SHALLOWS_SET,
  ROOTS_SET,
];
