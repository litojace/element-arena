/**
 * Every place's painted pictures. A new place is a painter file of its own
 * (`<id>.ts`) and one line here (docs/story-comics.md). Never loaded by the
 * game: it shows the pictures.
 */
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
import { ARENA_SET } from "./arena";
import { CAMP_SET } from "./camp";
import { COLUMNS_SET } from "./columns";
import { GARDENS_SET } from "./gardens";
import { HEIGHTS_SET } from "./heights";
import { HOLLOW_SET } from "./hollow";
import { MAP_NIGHT_SET } from "./map-night";
import { SHALLOWS_SET } from "./shallows";
import { SPLIT_GUTTER_SET } from "./split-gutter";
import { SQUARE_SET } from "./square";
import { TIDELOTL_SHAPE_SET } from "./tidelotl-shape";
import { TRAM_ROOF_SET } from "./tram-roof";
import { VALE_SET } from "./vale";
import { WELL_SET } from "./well";
import { YARD_GATE_SET } from "./yard-gate";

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
  COLUMNS_SET,
  CAMP_SET,
  HOLLOW_SET,
  WELL_SET,
  ARENA_SET,
  SHALLOWS_SET,
  SQUARE_SET,
  GARDENS_SET,
  HEIGHTS_SET,
  TIDELOTL_SHAPE_SET,
  HUM_SET,
];
