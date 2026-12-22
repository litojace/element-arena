/**
 * Every place's painted pictures. A new place is a painter file of its own
 * (`<id>.ts`) and one line here (docs/story-comics.md). Never loaded by the
 * game: it shows the pictures.
 */
import type { ScenerySet } from "./scene-picture";
import { ARENA_SET } from "./arena";
import { CAMP_SET } from "./camp";
import { CANYON_SET } from "./canyon";
import { COLUMNS_SET } from "./columns";
import { HEARTHHOLLOW_SET } from "./hearthhollow";
import { HEARTHHOLLOW_KITCHEN_SET } from "./hearthhollow-kitchen";
import { HEARTHHOLLOW_SKY_SET } from "./hearthhollow-sky";
import { HEARTHHOLLOW_WOODPILE_SET } from "./hearthhollow-woodpile";
import { HIGH_STEPS_SET } from "./high-steps";
import { HOLLOW_SET } from "./hollow";
import { PEAKS_SET } from "./peaks";
import { SKY_TERRACE_SET } from "./sky-terrace";
import { SQUARE_SET } from "./square";
import { TIDELOTL_SHAPE_SET } from "./tidelotl-shape";
import { SHALLOWS_SET } from "./shallows";
import { VALE_SET } from "./vale";
import { WELL_SET } from "./well";
import { WISH_WALL_SET } from "./wish-wall";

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
  HEARTHHOLLOW_SKY_SET,
  HIGH_STEPS_SET,
  CANYON_SET,
  SKY_TERRACE_SET,
  WISH_WALL_SET,
  TIDELOTL_SHAPE_SET,
  SHALLOWS_SET,
];
