/**
 * Every place's painted pictures. A new place is a painter file of its own
 * (`<id>.ts`) and one line here (docs/story-comics.md). Never loaded by the
 * game: it shows the pictures.
 */
import { ROOTS_SET } from "./roots";
import { ROOTS_COURT_SET } from "./roots-court";
import { ROOTS_ABOVE_SET } from "./roots-above";
import { ROOTS_HOLLOW_SET } from "./roots-hollow";
import { ROOTS_RIDGE_SET } from "./roots-ridge";
import { ROOTS_SEVEN_SET } from "./roots-seven";
import { ROOTS_THEN_SET } from "./roots-then";
import { ROOTS_THINGS_SET } from "./roots-things";
import { ROOTS_TUNNEL_SET } from "./roots-tunnel";
import type { ScenerySet } from "./scene-picture";
import { HUM_SET } from "./hum-lights";
import { INKPURR_SHAPE_SET } from "./inkpurr-shape";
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
import { ARENA_PILLAR_SET } from "./arena-pillar";
import { ARENA_SET } from "./arena";
import { BELONGINGS_SET } from "./belongings";
import { BOARD_SET } from "./board";
import { CAMP_SET } from "./camp";
import { CLUES_SET } from "./clues";
import { CANYON_SET } from "./canyon";
import { CARD_SET } from "./card";
import { COILWORKS_FLOOR_SET } from "./coilworks-floor";
import { COLUMNS_SET } from "./columns";
import { GARDENS_SET } from "./gardens";
import { DOZY_HEIGHTS_SET } from "./dozy-heights";
import { HOLLOW_SET } from "./hollow";
import { PLAZA_SET } from "./plaza";
import { PRISMELL_SHAPE_SET } from "./prismell-shape";
import { SNOOZAKU_SHAPE_SET } from "./snoozaku-shape";
import { CROWD_SET } from "./crowd";
import { DUSK_WELL_SET } from "./dusk-well";
import { MAP_NIGHT_SET } from "./map-night";
import { FINALE_GOODBYES_SET } from "./finale-goodbyes";
import { GATE_SET } from "./gate";
import { HEIGHTS_SET } from "./heights";
import { HOLES_SET } from "./holes";
import { LANDING_SET } from "./landing";
import { PEBBLES_SET } from "./pebbles";
import { PLAZA_EVENING_SET } from "./plaza-evening";
import { RUBBLE_SET } from "./rubble";
import { SEVEN_CARDS_SET } from "./seven-cards";
import { SHUTTERS_SET } from "./shutters";
import { SPIRE_VIEW_SET } from "./spire-view";
import { SQUARE_SET } from "./square";
import { TIDELOTL_SHAPE_SET } from "./tidelotl-shape";
import { VALE_SET } from "./vale";
import { VALE_NIGHT_SET } from "./vale-night";
import { WELL_SET } from "./well";

export const SCENERY_SETS: readonly ScenerySet[] = [
  VALE_SET,
  VALE_NIGHT_SET,
  SHALLOWS_SET,
  SHALLOWS_DOCK_SET,
  SHALLOWS_WRECK_SET,
  SHALLOWS_DUSK_SET,
  SHALLOWS_MARSH_SET,
  SHALLOWS_EVENING_SET,
  SHALLOWS_COURT_SET,
  SHALLOWS_PRACTICE_SET,
  SHALLOWS_NIGHT_SET,
  GARDENS_SET,
  SHALLOWS_THINGS_SET,
  COILWORKS_FLOOR_SET,
  COLUMNS_SET,
  CAMP_SET,
  HOLLOW_SET,
  HUM_SET,
  WELL_SET,
  ARENA_SET,
  ROOTS_SET,
  ROOTS_COURT_SET,
  ROOTS_TUNNEL_SET,
  ROOTS_RIDGE_SET,
  ROOTS_ABOVE_SET,
  ROOTS_HOLLOW_SET,
  ROOTS_SEVEN_SET,
  ROOTS_THEN_SET,
  ROOTS_THINGS_SET,
  SQUARE_SET,
  PLAZA_SET,
  DOZY_HEIGHTS_SET,
  CLUES_SET,
  TIDELOTL_SHAPE_SET,
  SNOOZAKU_SHAPE_SET,
  INKPURR_SHAPE_SET,
  PRISMELL_SHAPE_SET,
  ARENA_PILLAR_SET,
  BELONGINGS_SET,
  BOARD_SET,
  CANYON_SET,
  CARD_SET,
  CROWD_SET,
  DUSK_WELL_SET,
  GATE_SET,
  FINALE_GOODBYES_SET,
  MAP_NIGHT_SET,
  HEIGHTS_SET,
  HOLES_SET,
  LANDING_SET,
  PEBBLES_SET,
  PLAZA_EVENING_SET,
  RUBBLE_SET,
  SEVEN_CARDS_SET,
  SHUTTERS_SET,
  SPIRE_VIEW_SET,
];
