import type { ComicBackdrop } from "../story/comic/backdrops";
import { HEIGHTS_GROUND } from "../story/comic/backdrops/dozy-heights-ground";

/**
 * The place of each stage with a briefing, as its own comics show it. One
 * that isn't here stands on its court's own picture: its comic's place has no
 * floor wide enough for two sides (a bridge, a cliff's edge, a stair).
 */
export const STAGE_PLACES: Readonly<Record<string, ComicBackdrop>> = {
  "c1-t3": "columns",
  "c1-s2": "camp",
  "c1-t8": "arena-day",
  "c2-t3": "shallows-wreck",
  "c2-s2": "shallows-low-tide",
  "c2-t5": "shallows-marsh",
  "c2-t8": "shallows-throne",
  "c3-s1": "gardens-row-window",
  "c3-t7": "gardens-gate",
  "c3-t8": "gardens-yard-crowd",
  "c4-t8": "heights-nest",
  "c5-t3": "mirror-garden",
  "c5-t5": "lancers-court",
  "c5-t8": "sun-atrium-doors",
  "c6-s1": "wish-wall-dawn",
  "c6-t8": "sky-terrace",
  "c7-t5": "magnet-yard",
  "c7-t7": "ring-lower",
  "c7-t8": "ring-storm",
  "finale-t1": "vale-night",
  "finale-t4": "root-seven",
  "finale-t5": "root-seven",
};

/**
 * The nearest line a briefing stands on, in percent of the picture's height,
 * where the picture has a second ground before the one the two sides share:
 * the Nest's landing, with its steps, lies under its deck. (The comics stand
 * on both, so it is not in the floor's own note.)
 */
export const STANDS_FROM: Partial<Record<ComicBackdrop, number>> = {
  "heights-nest": HEIGHTS_GROUND.nestDeck,
};
