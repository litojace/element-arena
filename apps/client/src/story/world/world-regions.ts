/**
 * The world map's eight regions round the Spire (docs/story/04-systems.md
 * on claude/story-design, section 7; mock 3): each chapter's region by its
 * place in the story's order, its Keeper (whose roster colour and splash
 * art its medallion wears) and where it sits on the map. A chapter that is
 * in the catalog (packages/shared/src/story/catalog.ts) fills its region
 * with its stages; one that isn't yet shows locked. Adding a region's
 * chapter changes the catalog, not this list.
 *
 * Names are words (storymap.region.<order>); each Keeper also carries its
 * note (storymap.note.<order>, DO … TI): a second sign beside its colour,
 * since two pairs of roster colours are close (Inkpurr and Snoozaku;
 * Prismell and the Storm Twins).
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";

export interface WorldRegion {
  /** The chapter's place in the story's order (StoryChapter.order). */
  order: number;
  /** Its Keeper; null for the finale's region, which stays a "?". */
  keeper: RaidBossId | null;
  /** Its medallion's centre, in percent of the map's box. */
  at: readonly [x: number, y: number];
}

export const WORLD_REGIONS: readonly WorldRegion[] = [
  { order: 1, keeper: "grumblecrag", at: [17, 58] },
  { order: 2, keeper: "tidewyrm", at: [8, 26] },
  { order: 3, keeper: "gloomshade", at: [25, 8] },
  { order: 4, keeper: "somnara", at: [44, 9] },
  { order: 5, keeper: "prismatail", at: [64, 16] },
  { order: 6, keeper: "emberwing", at: [86, 33] },
  { order: 7, keeper: "storm-twins", at: [89, 68] },
  { order: 8, keeper: null, at: [68, 84] },
];

/** Where the trail starts: the Plaza, at the bottom of the map. */
export const WORLD_START: readonly [number, number] = [46, 94];
/** The Spire's foot and tip, in the map's middle (map %, its picture's box). */
export const WORLD_SPIRE = { x: 50, foot: 70, top: 25 } as const;

/**
 * Each chapter's comics and the stage each comes before, so the trail
 * shows a comic as a stop of its own (story/comic/comics.ts has the
 * comics). It moves into the comics' data once that file carries it.
 */
export const COMIC_BEFORE: Readonly<Record<string, string>> = {
  "ch1.opening": "c1-t1",
};
