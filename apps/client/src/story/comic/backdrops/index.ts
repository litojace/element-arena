/**
 * Every backdrop a comic's panel can name. A new place is a file of its
 * own beside this one and one line here (docs/story-comics.md).
 */
import type { Backdrop } from "./backdrop";
import { ARENA_BACKDROPS } from "./arena";
import { CAMP_BACKDROPS } from "./camp";
import { CANYON_BACKDROPS } from "./canyon";
import { COILWORKS_BACKDROPS } from "./coilworks";
import { COLUMNS_BACKDROPS } from "./columns";
import { DOZY_HEIGHTS_BACKDROPS } from "./dozy-heights";
import { GARDENS_BACKDROPS } from "./gardens";
import { GATE_BACKDROPS } from "./gate";
import { HEIGHTS_BACKDROPS } from "./heights";
import { HOLLOW_BACKDROPS } from "./hollow";
import { HUM_BACKDROPS } from "./hum";
import { MAP_BACKDROPS } from "./map";
import { PLAIN_BACKDROPS } from "./plain";
import { PLAZA_BACKDROPS } from "./plaza-fountain";
import { ROOTS_BACKDROPS } from "./roots";
import { SHALLOWS_BACKDROPS } from "./shallows";
import { SPIRE_VIEW_BACKDROPS } from "./spire-view";
import { SQUARE_BACKDROPS } from "./square";
import { VALE_BACKDROPS } from "./vale";
import { WELL_BACKDROPS } from "./well";

/** The files, apart, so a test can see no two use one name. */
export const BACKDROP_FILES = [
  ARENA_BACKDROPS,
  CAMP_BACKDROPS,
  CANYON_BACKDROPS,
  COILWORKS_BACKDROPS,
  COLUMNS_BACKDROPS,
  DOZY_HEIGHTS_BACKDROPS,
  GARDENS_BACKDROPS,
  HOLLOW_BACKDROPS,
  GATE_BACKDROPS,
  HEIGHTS_BACKDROPS,
  HUM_BACKDROPS,
  MAP_BACKDROPS,
  PLAIN_BACKDROPS,
  PLAZA_BACKDROPS,
  ROOTS_BACKDROPS,
  SHALLOWS_BACKDROPS,
  SPIRE_VIEW_BACKDROPS,
  SQUARE_BACKDROPS,
  VALE_BACKDROPS,
  WELL_BACKDROPS,
] as const;

const ALL = {
  ...ARENA_BACKDROPS,
  ...CAMP_BACKDROPS,
  ...CANYON_BACKDROPS,
  ...COILWORKS_BACKDROPS,
  ...COLUMNS_BACKDROPS,
  ...DOZY_HEIGHTS_BACKDROPS,
  ...GARDENS_BACKDROPS,
  ...GATE_BACKDROPS,
  ...HEIGHTS_BACKDROPS,
  ...HOLLOW_BACKDROPS,
  ...HUM_BACKDROPS,
  ...MAP_BACKDROPS,
  ...PLAIN_BACKDROPS,
  ...PLAZA_BACKDROPS,
  ...SPIRE_VIEW_BACKDROPS,
  ...SQUARE_BACKDROPS,
  ...VALE_BACKDROPS,
  ...SHALLOWS_BACKDROPS,
  ...ROOTS_BACKDROPS,
  ...WELL_BACKDROPS,
} satisfies Record<string, Backdrop>;

export type ComicBackdrop = keyof typeof ALL;
export const BACKDROPS: Readonly<Record<ComicBackdrop, Backdrop>> = ALL;
