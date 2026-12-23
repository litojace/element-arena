/**
 * Every backdrop a comic's panel can name. A new place is a file of its
 * own beside this one and one line here (docs/story-comics.md).
 */
import type { Backdrop } from "./backdrop";
import { COILWORKS_BACKDROPS } from "./coilworks";
import { CONDUCTOR_RING_BACKDROPS } from "./conductor-ring";
import { MAP_BACKDROPS } from "./map";
import { NEON_ROOF_BACKDROPS } from "./neon-roof";
import { PLAIN_BACKDROPS } from "./plain";
import { SWITCHYARD_BACKDROPS } from "./switchyard";
import { ARENA_BACKDROPS } from "./arena";
import { CAMP_BACKDROPS } from "./camp";
import { SANDSTORM_BACKDROPS } from "./sandstorm";
import { COLUMNS_BACKDROPS } from "./columns";
import { HEARTHHOLLOW_BACKDROPS } from "./hearthhollow";
import { HIGH_STEPS_BACKDROPS } from "./high-steps";
import { GARDENS_BACKDROPS } from "./gardens";
import { CANYON_BACKDROPS } from "./canyon";
import { DOZY_HEIGHTS_BACKDROPS } from "./dozy-heights";
import { GATE_BACKDROPS } from "./gate";
import { HEIGHTS_BACKDROPS } from "./heights";
import { HOLLOW_BACKDROPS } from "./hollow";
import { HUM_BACKDROPS } from "./hum";
import { PEAKS_BACKDROPS } from "./peaks";
import { SKY_TERRACE_BACKDROPS } from "./sky-terrace";
import { SPIRE_VIEW_BACKDROPS } from "./spire-view";
import { SQUARE_BACKDROPS } from "./square";
import { SHALLOWS_BACKDROPS } from "./shallows";
import { PLAZA_BACKDROPS } from "./plaza-fountain";
import { VALE_BACKDROPS } from "./vale";
import { WELL_BACKDROPS } from "./well";
import { ATRIUM_DOORS_BACKDROPS } from "./atrium-doors";
import { ATRIUM_FRONT_BACKDROPS } from "./atrium-front";
import { DOJO_BACKDROPS } from "./dojo";
import { LANCERS_COURT_BACKDROPS } from "./lancers-court";
import { MIRROR_GARDEN_BACKDROPS } from "./mirror-garden";
import { PLAZA_NIGHT_BACKDROPS } from "./plaza-night";
import { PROMENADE_BACKDROPS } from "./promenade";
import { SHADE_BACKDROPS } from "./shade";
import { SUN_ATRIUM_BACKDROPS } from "./sun-atrium";
import { WISH_WALL_BACKDROPS } from "./wish-wall";

/** The files, apart, so a test can see no two use one name. */
export const BACKDROP_FILES = [
  HUM_BACKDROPS,
  PLAZA_BACKDROPS,
  VALE_BACKDROPS,
  COILWORKS_BACKDROPS,
  NEON_ROOF_BACKDROPS,
  SWITCHYARD_BACKDROPS,
  CONDUCTOR_RING_BACKDROPS,
  MAP_BACKDROPS,
  SHALLOWS_BACKDROPS,
  ARENA_BACKDROPS,
  CAMP_BACKDROPS,
  SANDSTORM_BACKDROPS,
  COLUMNS_BACKDROPS,
  HEARTHHOLLOW_BACKDROPS,
  HIGH_STEPS_BACKDROPS,
  HOLLOW_BACKDROPS,
  GATE_BACKDROPS,
  HEIGHTS_BACKDROPS,
  PLAIN_BACKDROPS,
  SPIRE_VIEW_BACKDROPS,
  SQUARE_BACKDROPS,
  WELL_BACKDROPS,
  ATRIUM_DOORS_BACKDROPS,
  ATRIUM_FRONT_BACKDROPS,
  DOJO_BACKDROPS,
  LANCERS_COURT_BACKDROPS,
  MIRROR_GARDEN_BACKDROPS,
  PLAZA_NIGHT_BACKDROPS,
  PROMENADE_BACKDROPS,
  SHADE_BACKDROPS,
  SUN_ATRIUM_BACKDROPS,
  PEAKS_BACKDROPS,
  SKY_TERRACE_BACKDROPS,
  GARDENS_BACKDROPS,
  CANYON_BACKDROPS,
  WISH_WALL_BACKDROPS,
  DOZY_HEIGHTS_BACKDROPS,
] as const;

const ALL = {
  ...ARENA_BACKDROPS,
  ...CAMP_BACKDROPS,
  ...SANDSTORM_BACKDROPS,
  ...COLUMNS_BACKDROPS,
  ...HEARTHHOLLOW_BACKDROPS,
  ...HIGH_STEPS_BACKDROPS,
  ...GARDENS_BACKDROPS,
  ...CANYON_BACKDROPS,
  ...DOZY_HEIGHTS_BACKDROPS,
  ...GATE_BACKDROPS,
  ...HEIGHTS_BACKDROPS,
  ...HOLLOW_BACKDROPS,
  ...HUM_BACKDROPS,
  ...PEAKS_BACKDROPS,
  ...PLAIN_BACKDROPS,
  ...SKY_TERRACE_BACKDROPS,
  ...SPIRE_VIEW_BACKDROPS,
  ...SQUARE_BACKDROPS,
  ...VALE_BACKDROPS,
  ...COILWORKS_BACKDROPS,
  ...NEON_ROOF_BACKDROPS,
  ...SWITCHYARD_BACKDROPS,
  ...CONDUCTOR_RING_BACKDROPS,
  ...MAP_BACKDROPS,
  ...SHALLOWS_BACKDROPS,
  ...WELL_BACKDROPS,
  ...ATRIUM_DOORS_BACKDROPS,
  ...ATRIUM_FRONT_BACKDROPS,
  ...DOJO_BACKDROPS,
  ...LANCERS_COURT_BACKDROPS,
  ...MIRROR_GARDEN_BACKDROPS,
  ...PLAZA_NIGHT_BACKDROPS,
  ...PROMENADE_BACKDROPS,
  ...SHADE_BACKDROPS,
  ...SUN_ATRIUM_BACKDROPS,
  ...WISH_WALL_BACKDROPS,
  ...PLAZA_BACKDROPS,
} satisfies Record<string, Backdrop>;

export type ComicBackdrop = keyof typeof ALL;
export const BACKDROPS: Readonly<Record<ComicBackdrop, Backdrop>> = ALL;
