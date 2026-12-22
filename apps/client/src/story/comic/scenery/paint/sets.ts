/**
 * Every place's painted pictures. A new place is a painter file of its own
 * (`<id>.ts`) and one line here (docs/story-comics.md). Never loaded by the
 * game: it shows the pictures.
 */
import type { ScenerySet } from "./scene-picture";
import { ARENA_SET } from "./arena";
import { CAMP_SET } from "./camp";
import { COLUMNS_SET } from "./columns";
import { HEIGHTS_SET } from "./heights";
import { HOLLOW_SET } from "./hollow";
import { PLAZA_SET } from "./plaza";
import { SQUARE_SET } from "./square";
import { SHALLOWS_SET } from "./shallows";
import { TIDELOTL_SHAPE_SET } from "./tidelotl-shape";
import { GARDENS_SET } from "./gardens";
import { DOJO_SET } from "./dojo";
import { LANCERS_COURT_SET } from "./lancers-court";
import { LENS_CUSHION_SET } from "./lens-cushion";
import { MIRROR_GARDEN_SET } from "./mirror-garden";
import { PROMENADE_SET } from "./promenade";
import { SHADE_SET } from "./shade";
import { SUN_ATRIUM_SET } from "./sun-atrium";
import { VALE_SET } from "./vale";
import { WELL_SET } from "./well";
import { WORN_GLASSES_SET } from "./worn-glasses";

export const SCENERY_SETS: readonly ScenerySet[] = [
  VALE_SET,
  COLUMNS_SET,
  CAMP_SET,
  HOLLOW_SET,
  WELL_SET,
  ARENA_SET,
  SQUARE_SET,
  PLAZA_SET,
  SHALLOWS_SET,
  HEIGHTS_SET,
  TIDELOTL_SHAPE_SET,
  GARDENS_SET,
  PROMENADE_SET,
  MIRROR_GARDEN_SET,
  DOJO_SET,
  SHADE_SET,
  SUN_ATRIUM_SET,
  LANCERS_COURT_SET,
  LENS_CUSHION_SET,
  WORN_GLASSES_SET,
];
