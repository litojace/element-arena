/**
 * The world map's eight regions round the Spire (docs/story/04-systems.md
 * on claude/story-design, section 7; mock 3): each chapter's region by its
 * place in the story's order, its Keeper (whose roster colour and splash
 * art its medallion wears). A chapter that is
 * in the catalog (packages/shared/src/story/catalog.ts) fills its region
 * with its stages; one that isn't yet shows locked. Adding a region's
 * chapter changes the catalog, not this list.
 *
 * Names are words (storymap.region.<order>); each Keeper also carries its
 * note (storymap.note.<order>, DO … TI): a second sign beside its colour,
 * since two pairs of roster colours are close (Inkpurr and Snoozaku;
 * Prismell and the Storm Twins).
 *
 * Where each stands is the painting's to say (world-pictures.ts PLACES), on
 * the world map and on the comic's night map (comic/scenery/map-places.ts).
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";

export interface WorldRegion {
  /** The chapter's place in the story's order (StoryChapter.order). */
  order: number;
  /** Its Keeper; null for the finale's region, which stays a "?". */
  keeper: RaidBossId | null;
}

export const WORLD_REGIONS: readonly WorldRegion[] = [
  { order: 1, keeper: "grumblecrag" },
  { order: 2, keeper: "tidewyrm" },
  { order: 3, keeper: "gloomshade" },
  { order: 4, keeper: "somnara" },
  { order: 5, keeper: "prismatail" },
  { order: 6, keeper: "emberwing" },
  { order: 7, keeper: "storm-twins" },
  { order: 8, keeper: null },
];
