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
import { COILWORKS_SET } from "./coilworks";
import { COILWORKS_FLOOR_SET } from "./coilworks-floor";
import { COILWORKS_SCREEN_SET } from "./coilworks-screen";
import { COILWORKS_STOP_SET } from "./coilworks-stop";
import { COILWORKS_STREET_SET } from "./coilworks-street";
import { COILWORKS_THINGS_SET } from "./coilworks-things";
import { CONDUCTOR_RING_SET } from "./conductor-ring";
import { MAGNET_YARD_EVENING_SET } from "./magnet-yard-evening";
import { NEON_ROOF_SET } from "./neon-roof";
import { POLARITY_MARKS_SET } from "./polarity-marks";
import { RAIL_CLOSE_SET } from "./rail-close";
import { RING_CLIMB_SET } from "./ring-climb";
import { SWITCHYARD_SET } from "./switchyard";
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
import { SANDSTORM_SET } from "./sandstorm";
import { CLIMB_SET } from "./climb";
import { HEARTHHOLLOW_SET } from "./hearthhollow";
import { HEARTHHOLLOW_KITCHEN_SET } from "./hearthhollow-kitchen";
import { HEARTHHOLLOW_SKY_SET } from "./hearthhollow-sky";
import { HEARTHHOLLOW_WOODPILE_SET } from "./hearthhollow-woodpile";
import { HIGH_STEPS_SET } from "./high-steps";
import { FESTIVAL_GIFTS_SET } from "./festival-gifts";
import { KIOSK_SET } from "./festival-kiosk";
import { FESTIVAL_THINGS_SET } from "./festival-things";
import { HEIGHTS_SET } from "./heights";
import { MAP_NIGHT_SET } from "./map-night";
import { SPLIT_GUTTER_SET } from "./split-gutter";
import { PEAKS_SET } from "./peaks";
import { SKY_TERRACE_SET } from "./sky-terrace";
import { CANYON_SET } from "./canyon";
import { CARD_SET } from "./card";
import { COLUMNS_SET } from "./columns";
import { GARDENS_SET } from "./gardens";
import { DOZY_HEIGHTS_SET } from "./dozy-heights";
import { HOLLOW_SET } from "./hollow";
import { PLAZA_SET } from "./plaza";
import { LUMIWICK_SHAPE_SET } from "./lumiwick-shape";
import { PRISMELL_SHAPE_SET } from "./prismell-shape";
import { SNOOZAKU_SHAPE_SET } from "./snoozaku-shape";
import { CROWD_SET } from "./crowd";
import { DUSK_WELL_SET } from "./dusk-well";
import { FINALE_GOODBYES_SET } from "./finale-goodbyes";
import { GATE_SET } from "./gate";
import { HOLES_SET } from "./holes";
import { LANDING_SET } from "./landing";
import { PEBBLES_SET } from "./pebbles";
import { PLAZA_EVENING_SET } from "./plaza-evening";
import { RUBBLE_SET } from "./rubble";
import { SEVEN_CARDS_SET } from "./seven-cards";
import { SHUTTERS_SET } from "./shutters";
import { SPIRE_VIEW_SET } from "./spire-view";
import { SQUARE_SET } from "./square";
import { STORM_TWINS_SHAPE_SET } from "./storm-twins-shape";
import { TIDELOTL_SHAPE_SET } from "./tidelotl-shape";
import { TRAM_ROOF_SET } from "./tram-roof";
import { VALE_SET } from "./vale";
import { VALE_NIGHT_SET } from "./vale-night";
import { WELL_SET } from "./well";
import { ATRIUM_DOORS_SET } from "./atrium-doors";
import { ATRIUM_FRONT_SET } from "./atrium-front";
import { ATRIUM_NIGHT_SET } from "./atrium-night";
import { GLASSES_BASKET_SET } from "./glasses-basket";
import { DOJO_SET } from "./dojo";
import { KINGFISHER_LENS_SET } from "./kingfisher-lens";
import { LANCERS_COURT_SET } from "./lancers-court";
import { LENS_CUSHION_SET } from "./lens-cushion";
import { MIRROR_GARDEN_SET } from "./mirror-garden";
import { PHOTO_SHOOT_SET } from "./photo-shoot";
import { PLAZA_NIGHT_SET } from "./plaza-night";
import { PRISM_LANCES_SET } from "./prism-lances";
import { PROMENADE_SET } from "./promenade";
import { SHADE_SET } from "./shade";
import { SHADE_DUSK_SET } from "./shade-dusk";
import { SUN_ATRIUM_SET } from "./sun-atrium";
import { WORN_GLASSES_SET } from "./worn-glasses";
import { YARD_GATE_SET } from "./yard-gate";
import { WISH_WALL_SET } from "./wish-wall";

export const SCENERY_SETS: readonly ScenerySet[] = [
  VALE_SET,
  COILWORKS_SET,
  COILWORKS_STREET_SET,
  COILWORKS_SCREEN_SET,
  COILWORKS_STOP_SET,
  COILWORKS_THINGS_SET,
  TRAM_ROOF_SET,
  POLARITY_MARKS_SET,
  RAIL_CLOSE_SET,
  COILWORKS_FLOOR_SET,
  NEON_ROOF_SET,
  SWITCHYARD_SET,
  MAGNET_YARD_EVENING_SET,
  YARD_GATE_SET,
  CONDUCTOR_RING_SET,
  RING_CLIMB_SET,
  SPLIT_GUTTER_SET,
  MAP_NIGHT_SET,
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
  HEIGHTS_SET,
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
  INKPURR_SHAPE_SET,
  TIDELOTL_SHAPE_SET,
  SNOOZAKU_SHAPE_SET,
  LUMIWICK_SHAPE_SET,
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
  HOLES_SET,
  LANDING_SET,
  PEBBLES_SET,
  PLAZA_EVENING_SET,
  RUBBLE_SET,
  SEVEN_CARDS_SET,
  SHUTTERS_SET,
  SPIRE_VIEW_SET,
  ATRIUM_DOORS_SET,
  ATRIUM_FRONT_SET,
  ATRIUM_NIGHT_SET,
  GLASSES_BASKET_SET,
  DOJO_SET,
  KINGFISHER_LENS_SET,
  LANCERS_COURT_SET,
  LENS_CUSHION_SET,
  MIRROR_GARDEN_SET,
  PHOTO_SHOOT_SET,
  PLAZA_NIGHT_SET,
  PRISM_LANCES_SET,
  PROMENADE_SET,
  SHADE_SET,
  SHADE_DUSK_SET,
  SUN_ATRIUM_SET,
  WORN_GLASSES_SET,
];
