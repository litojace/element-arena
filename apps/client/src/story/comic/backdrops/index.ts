/**
 * Every backdrop a comic's panel can name. A new place is a file of its
 * own beside this one and one line here (docs/story-comics.md).
 */
import type { Backdrop } from "./backdrop";
import { ARENA_BACKDROPS } from "./arena";
import { CAMP_BACKDROPS } from "./camp";
import { COLUMNS_BACKDROPS } from "./columns";
import { HEIGHTS_BACKDROPS } from "./heights";
import { GARDENS_BACKDROPS } from "./gardens";
import { HOLLOW_BACKDROPS } from "./hollow";
import { MIRROR_GARDEN_BACKDROPS } from "./mirror-garden";
import { ATRIUM_DOORS_BACKDROPS } from "./atrium-doors";
import { ATRIUM_FRONT_BACKDROPS } from "./atrium-front";
import { HUM_BACKDROPS } from "./hum";
import { PLAIN_BACKDROPS } from "./plain";
import { PLAZA_BACKDROPS } from "./plaza-fountain";
import { PLAZA_NIGHT_BACKDROPS } from "./plaza-night";
import { SHALLOWS_BACKDROPS } from "./shallows";
import { SQUARE_BACKDROPS } from "./square";
import { PROMENADE_BACKDROPS } from "./promenade";
import { DOJO_BACKDROPS } from "./dojo";
import { LANCERS_COURT_BACKDROPS } from "./lancers-court";
import { SHADE_BACKDROPS } from "./shade";
import { SUN_ATRIUM_BACKDROPS } from "./sun-atrium";
import { VALE_BACKDROPS } from "./vale";
import { WELL_BACKDROPS } from "./well";

/** The files, apart, so a test can see no two use one name. */
export const BACKDROP_FILES = [
  HUM_BACKDROPS,
  PLAIN_BACKDROPS,
  PLAZA_BACKDROPS,
  VALE_BACKDROPS,
  SHALLOWS_BACKDROPS,
  ARENA_BACKDROPS,
  CAMP_BACKDROPS,
  COLUMNS_BACKDROPS,
  HEIGHTS_BACKDROPS,
  HOLLOW_BACKDROPS,
  SQUARE_BACKDROPS,
  GARDENS_BACKDROPS,
  MIRROR_GARDEN_BACKDROPS,
  PROMENADE_BACKDROPS,
  DOJO_BACKDROPS,
  LANCERS_COURT_BACKDROPS,
  SHADE_BACKDROPS,
  SUN_ATRIUM_BACKDROPS,
  ATRIUM_FRONT_BACKDROPS,
  PLAZA_NIGHT_BACKDROPS,
  WELL_BACKDROPS,
] as const;

const ALL = {
  ...ARENA_BACKDROPS,
  ...CAMP_BACKDROPS,
  ...COLUMNS_BACKDROPS,
  ...HEIGHTS_BACKDROPS,
  ...GARDENS_BACKDROPS,
  ...HOLLOW_BACKDROPS,
  ...MIRROR_GARDEN_BACKDROPS,
  ...HUM_BACKDROPS,
  ...PLAIN_BACKDROPS,
  ...PLAZA_BACKDROPS,
  ...PROMENADE_BACKDROPS,
  ...DOJO_BACKDROPS,
  ...LANCERS_COURT_BACKDROPS,
  ...SHADE_BACKDROPS,
  ...SQUARE_BACKDROPS,
  ...SUN_ATRIUM_BACKDROPS,
  ...ATRIUM_DOORS_BACKDROPS,
  ...ATRIUM_FRONT_BACKDROPS,
  ...PLAZA_NIGHT_BACKDROPS,
  ...VALE_BACKDROPS,
  ...SHALLOWS_BACKDROPS,
  ...WELL_BACKDROPS,
} satisfies Record<string, Backdrop>;

export type ComicBackdrop = keyof typeof ALL;
export const BACKDROPS: Readonly<Record<ComicBackdrop, Backdrop>> = ALL;
