/**
 * Every place's painted pictures. A new place is a painter file of its own
 * (`<id>.ts`) and one line here (docs/story-comics.md). Never loaded by the
 * game: it shows the pictures.
 */
import type { ScenerySet } from "./scene-picture";
import { HUM_SET } from "./hum-lights";
import { SHALLOWS_SET } from "./shallows";
import { SHALLOWS_COURT_SET } from "./shallows-court";
import { SHALLOWS_DOCK_SET } from "./shallows-dock";
import { SHALLOWS_DUSK_SET } from "./shallows-dusk";
import { SHALLOWS_EVENING_SET } from "./shallows-evening";
import { SHALLOWS_MARSH_SET } from "./shallows-marsh";
import { SHALLOWS_NIGHT_SET } from "./shallows-night";
import { SHALLOWS_PRACTICE_SET } from "./shallows-practice";
import { SHALLOWS_THINGS_SET } from "./shallows-things";
import { SHALLOWS_WRECK_SET } from "./shallows-wreck";
import { ARENA_SET } from "./arena";
import { ATRIUM_DOORS_SET } from "./atrium-doors";
import { ATRIUM_FRONT_SET } from "./atrium-front";
import { CAMP_SET } from "./camp";
import { COLUMNS_SET } from "./columns";
import { HEIGHTS_SET } from "./heights";
import { HOLLOW_SET } from "./hollow";
import { PLAZA_SET } from "./plaza";
import { SQUARE_SET } from "./square";
import { INKPURR_SHAPE_SET } from "./inkpurr-shape";
import { TIDELOTL_SHAPE_SET } from "./tidelotl-shape";
import { GARDENS_SET } from "./gardens";
import { DOJO_SET } from "./dojo";
import { LANCERS_COURT_SET } from "./lancers-court";
import { KINGFISHER_LENS_SET } from "./kingfisher-lens";
import { LENS_CUSHION_SET } from "./lens-cushion";
import { MIRROR_GARDEN_SET } from "./mirror-garden";
import { PLAZA_NIGHT_SET } from "./plaza-night";
import { PHOTO_SHOOT_SET } from "./photo-shoot";
import { PRISM_LANCES_SET } from "./prism-lances";
import { PROMENADE_SET } from "./promenade";
import { SHADE_SET } from "./shade";
import { SUN_ATRIUM_SET } from "./sun-atrium";
import { VALE_SET } from "./vale";
import { WELL_SET } from "./well";
import { WORN_GLASSES_SET } from "./worn-glasses";

export const SCENERY_SETS: readonly ScenerySet[] = [
  VALE_SET,
  SHALLOWS_SET,
  SHALLOWS_DOCK_SET,
  SHALLOWS_WRECK_SET,
  SHALLOWS_DUSK_SET,
  SHALLOWS_MARSH_SET,
  SHALLOWS_EVENING_SET,
  SHALLOWS_COURT_SET,
  SHALLOWS_PRACTICE_SET,
  SHALLOWS_NIGHT_SET,
  SHALLOWS_THINGS_SET,
  COLUMNS_SET,
  CAMP_SET,
  HOLLOW_SET,
  WELL_SET,
  ARENA_SET,
  SQUARE_SET,
  PLAZA_SET,
  HEIGHTS_SET,
  INKPURR_SHAPE_SET,
  TIDELOTL_SHAPE_SET,
  GARDENS_SET,
  PROMENADE_SET,
  MIRROR_GARDEN_SET,
  DOJO_SET,
  SHADE_SET,
  SUN_ATRIUM_SET,
  ATRIUM_DOORS_SET,
  ATRIUM_FRONT_SET,
  PLAZA_NIGHT_SET,
  LANCERS_COURT_SET,
  LENS_CUSHION_SET,
  KINGFISHER_LENS_SET,
  PHOTO_SHOOT_SET,
  PRISM_LANCES_SET,
  WORN_GLASSES_SET,
  HUM_SET,
];
