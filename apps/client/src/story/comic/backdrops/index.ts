/**
 * Every backdrop a comic's panel can name. A new place is a file of its
 * own beside this one and one line here (docs/story-comics.md).
 */
import type { Backdrop } from "./backdrop";
import { ARENA_BACKDROPS } from "./arena";
import { CAMP_BACKDROPS } from "./camp";
import { COLUMNS_BACKDROPS } from "./columns";
import { HEIGHTS_BACKDROPS } from "./heights";
import { HOLLOW_BACKDROPS } from "./hollow";
import { PLAIN_BACKDROPS } from "./plain";
import { PLAZA_BACKDROPS } from "./plaza-fountain";
import { SQUARE_BACKDROPS } from "./square";
import { SHALLOWS_BACKDROPS } from "./shallows";
import { VALE_BACKDROPS } from "./vale";
import { WELL_BACKDROPS } from "./well";

/** The files, apart, so a test can see no two use one name. */
export const BACKDROP_FILES = [
  PLAIN_BACKDROPS,
  PLAZA_BACKDROPS,
  VALE_BACKDROPS,
  ARENA_BACKDROPS,
  CAMP_BACKDROPS,
  COLUMNS_BACKDROPS,
  HEIGHTS_BACKDROPS,
  HOLLOW_BACKDROPS,
  SQUARE_BACKDROPS,
  WELL_BACKDROPS,
  SHALLOWS_BACKDROPS,
] as const;

const ALL = {
  ...ARENA_BACKDROPS,
  ...CAMP_BACKDROPS,
  ...COLUMNS_BACKDROPS,
  ...HEIGHTS_BACKDROPS,
  ...HOLLOW_BACKDROPS,
  ...PLAIN_BACKDROPS,
  ...PLAZA_BACKDROPS,
  ...SQUARE_BACKDROPS,
  ...VALE_BACKDROPS,
  ...WELL_BACKDROPS,
  ...SHALLOWS_BACKDROPS,
} satisfies Record<string, Backdrop>;

export type ComicBackdrop = keyof typeof ALL;
export const BACKDROPS: Readonly<Record<ComicBackdrop, Backdrop>> = ALL;
