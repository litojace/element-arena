/**
 * Every backdrop a comic's panel can name. A new place is a file of its
 * own beside this one and one line here (docs/story-comics.md).
 */
import type { Backdrop } from "./backdrop";
import { COILWORKS_BACKDROPS } from "./coilworks";
import { CONDUCTOR_RING_BACKDROPS } from "./conductor-ring";
import { NEON_ROOF_BACKDROPS } from "./neon-roof";
import { PLAIN_BACKDROPS } from "./plain";
import { SWITCHYARD_BACKDROPS } from "./switchyard";
import { VALE_BACKDROPS } from "./vale";

/** The files, apart, so a test can see no two use one name. */
export const BACKDROP_FILES = [
  PLAIN_BACKDROPS,
  VALE_BACKDROPS,
  COILWORKS_BACKDROPS,
  NEON_ROOF_BACKDROPS,
  SWITCHYARD_BACKDROPS,
  CONDUCTOR_RING_BACKDROPS,
] as const;

const ALL = {
  ...PLAIN_BACKDROPS,
  ...VALE_BACKDROPS,
  ...COILWORKS_BACKDROPS,
  ...NEON_ROOF_BACKDROPS,
  ...SWITCHYARD_BACKDROPS,
  ...CONDUCTOR_RING_BACKDROPS,
} satisfies Record<string, Backdrop>;

export type ComicBackdrop = keyof typeof ALL;
export const BACKDROPS: Readonly<Record<ComicBackdrop, Backdrop>> = ALL;
