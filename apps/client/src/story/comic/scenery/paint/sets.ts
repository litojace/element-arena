/**
 * Every place's painted pictures. A new place is a painter file of its own
 * (`<id>.ts`) and one line here (docs/story-comics.md). Never loaded by the
 * game: it shows the pictures.
 */
import type { ScenerySet } from "./scene-picture";
import { ARENA_SET } from "./arena";
import { CAMP_SET } from "./camp";
import { COLUMNS_SET } from "./columns";
import { HEARTHHOLLOW_SET } from "./hearthhollow";
import { HEARTHHOLLOW_KITCHEN_SET } from "./hearthhollow-kitchen";
import { HEARTHHOLLOW_WOODPILE_SET } from "./hearthhollow-woodpile";
import { HOLLOW_SET } from "./hollow";
import { PEAKS_SET } from "./peaks";
import { SQUARE_SET } from "./square";
import { VALE_SET } from "./vale";
import { WELL_SET } from "./well";

export const SCENERY_SETS: readonly ScenerySet[] = [
  VALE_SET,
  COLUMNS_SET,
  CAMP_SET,
  HOLLOW_SET,
  WELL_SET,
  ARENA_SET,
  SQUARE_SET,
  PEAKS_SET,
  HEARTHHOLLOW_SET,
  HEARTHHOLLOW_KITCHEN_SET,
  HEARTHHOLLOW_WOODPILE_SET,
];
