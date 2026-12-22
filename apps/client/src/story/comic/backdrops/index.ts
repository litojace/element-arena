/**
 * Every backdrop a comic's panel can name. A new place is a file of its
 * own beside this one and one line here (docs/story-comics.md).
 */
import type { Backdrop } from "./backdrop";
import { ARENA_BACKDROPS } from "./arena";
import { CAMP_BACKDROPS } from "./camp";
import { COLUMNS_BACKDROPS } from "./columns";
import { HEARTHHOLLOW_BACKDROPS } from "./hearthhollow";
import { HOLLOW_BACKDROPS } from "./hollow";
import { PEAKS_BACKDROPS } from "./peaks";
import { PLAIN_BACKDROPS } from "./plain";
import { SQUARE_BACKDROPS } from "./square";
import { VALE_BACKDROPS } from "./vale";
import { WELL_BACKDROPS } from "./well";

/** The files, apart, so a test can see no two use one name. */
export const BACKDROP_FILES = [
  ARENA_BACKDROPS,
  CAMP_BACKDROPS,
  COLUMNS_BACKDROPS,
  HEARTHHOLLOW_BACKDROPS,
  HOLLOW_BACKDROPS,
  PEAKS_BACKDROPS,
  PLAIN_BACKDROPS,
  SQUARE_BACKDROPS,
  VALE_BACKDROPS,
  WELL_BACKDROPS,
] as const;

const ALL = {
  ...ARENA_BACKDROPS,
  ...CAMP_BACKDROPS,
  ...COLUMNS_BACKDROPS,
  ...HEARTHHOLLOW_BACKDROPS,
  ...HOLLOW_BACKDROPS,
  ...PEAKS_BACKDROPS,
  ...PLAIN_BACKDROPS,
  ...SQUARE_BACKDROPS,
  ...VALE_BACKDROPS,
  ...WELL_BACKDROPS,
} satisfies Record<string, Backdrop>;

export type ComicBackdrop = keyof typeof ALL;
export const BACKDROPS: Readonly<Record<ComicBackdrop, Backdrop>> = ALL;
