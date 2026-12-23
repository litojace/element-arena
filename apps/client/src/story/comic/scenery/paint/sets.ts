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
import { SHALLOWS_THINGS_SET } from "./shallows-things";
import { SHALLOWS_WRECK_SET } from "./shallows-wreck";
import { ARENA_PILLAR_SET } from "./arena-pillar";
import { ARENA_SET } from "./arena";
import { BELONGINGS_SET } from "./belongings";
import { BOARD_SET } from "./board";
import { CAMP_SET } from "./camp";
import { SANDSTORM_SET } from "./sandstorm";
import { CLIMB_SET } from "./climb";
import { COLUMNS_SET } from "./columns";
import { HEARTHHOLLOW_SET } from "./hearthhollow";
import { HEARTHHOLLOW_KITCHEN_SET } from "./hearthhollow-kitchen";
import { HEARTHHOLLOW_SKY_SET } from "./hearthhollow-sky";
import { HEARTHHOLLOW_WOODPILE_SET } from "./hearthhollow-woodpile";
import { HIGH_STEPS_SET } from "./high-steps";
import { FESTIVAL_GIFTS_SET } from "./festival-gifts";
import { KIOSK_SET } from "./festival-kiosk";
import { FESTIVAL_THINGS_SET } from "./festival-things";
import { GARDENS_SET } from "./gardens";
import { HOLLOW_SET } from "./hollow";
import { PEAKS_SET } from "./peaks";
import { SKY_TERRACE_SET } from "./sky-terrace";
import { CANYON_SET } from "./canyon";
import { CARD_SET } from "./card";
import { CROWD_SET } from "./crowd";
import { DUSK_WELL_SET } from "./dusk-well";
import { GATE_SET } from "./gate";
import { HEIGHTS_SET } from "./heights";
import { HOLES_SET } from "./holes";
import { PEBBLES_SET } from "./pebbles";
import { RUBBLE_SET } from "./rubble";
import { SHUTTERS_SET } from "./shutters";
import { SPIRE_VIEW_SET } from "./spire-view";
import { SQUARE_SET } from "./square";
import { STORM_TWINS_SHAPE_SET } from "./storm-twins-shape";
import { TIDELOTL_SHAPE_SET } from "./tidelotl-shape";
import { VALE_SET } from "./vale";
import { WELL_SET } from "./well";
import { WISH_WALL_SET } from "./wish-wall";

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
  GARDENS_SET,
  SHALLOWS_THINGS_SET,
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
  CLIMB_SET,
  SANDSTORM_SET,
  SKY_TERRACE_SET,
  WISH_WALL_SET,
  FESTIVAL_THINGS_SET,
  FESTIVAL_GIFTS_SET,
  KIOSK_SET,
  STORM_TWINS_SHAPE_SET,
  TIDELOTL_SHAPE_SET,
  ARENA_PILLAR_SET,
  BELONGINGS_SET,
  BOARD_SET,
  CANYON_SET,
  CARD_SET,
  CROWD_SET,
  DUSK_WELL_SET,
  GATE_SET,
  HEIGHTS_SET,
  HOLES_SET,
  HUM_SET,
  PEBBLES_SET,
  RUBBLE_SET,
  SHUTTERS_SET,
  SPIRE_VIEW_SET,
];
