/**
 * Every backdrop a comic's panel can name. A new place is a file of its
 * own beside this one and one line here (docs/story-comics.md).
 */
import type { Backdrop } from "./backdrop";
import { PLAIN_BACKDROPS } from "./plain";
import { ROOTS_BACKDROPS } from "./roots";
import { SHALLOWS_BACKDROPS } from "./shallows";
import { VALE_BACKDROPS } from "./vale";

/** The files, apart, so a test can see no two use one name. */
export const BACKDROP_FILES = [
  PLAIN_BACKDROPS,
  VALE_BACKDROPS,
  SHALLOWS_BACKDROPS,
  ROOTS_BACKDROPS,
] as const;

const ALL = {
  ...PLAIN_BACKDROPS,
  ...VALE_BACKDROPS,
  ...SHALLOWS_BACKDROPS,
  ...ROOTS_BACKDROPS,
} satisfies Record<string, Backdrop>;

export type ComicBackdrop = keyof typeof ALL;
export const BACKDROPS: Readonly<Record<ComicBackdrop, Backdrop>> = ALL;
