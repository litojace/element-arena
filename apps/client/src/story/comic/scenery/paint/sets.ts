/**
 * Every place's painted pictures. A new place is a painter file of its own
 * (`<id>.ts`) and one line here (docs/story-comics.md). Never loaded by the
 * game: it shows the pictures.
 */
import type { ScenerySet } from "./scene-picture";
import { ARENA_SET } from "./arena";
import { CAMP_SET } from "./camp";
import { COLUMNS_SET } from "./columns";
import { GARDENS_SET } from "./gardens";
import { HOLLOW_SET } from "./hollow";
import { MIRROR_GARDEN_SET } from "./mirror-garden";
import { PROMENADE_SET } from "./promenade";
import { SHADE_SET } from "./shade";
import { SQUARE_SET } from "./square";
import { SUN_ATRIUM_SET } from "./sun-atrium";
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
  GARDENS_SET,
  PROMENADE_SET,
  MIRROR_GARDEN_SET,
  SHADE_SET,
  SUN_ATRIUM_SET,
];
