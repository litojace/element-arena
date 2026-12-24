/**
 * A story region's colour wherever it shows (the world map, its Notebook,
 * the player card's stamps): its Keeper's element's, as everywhere else in
 * the game. Its words: region-words.ts.
 */
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../../../../packages/shared/src/raid-roster";
import { STORY_CHAPTERS } from "../../../../../packages/shared/src/story/catalog";
import { WORLD_REGIONS } from "./world-regions";

export const elementToken = (element: string) =>
  `var(--el-${element.toLowerCase()})`;
export const keeperToken = (keeper: RaidBossId) =>
  elementToken(RAID_BOSSES[keeper].element);

const keeperOf = (order: number) =>
  WORLD_REGIONS.find((r) => r.order === order)?.keeper;
/** The finale: the one region without a Keeper. */
export const isFinaleRegion = (order: number) => !keeperOf(order);

/**
 * By the chapter's place in the story's order. The finale keeps its own
 * colour to itself until this player has won it (`won`), as its name does
 * (region-words.ts).
 */
export function regionColor(order: number, won = false) {
  const keeper = keeperOf(order);
  if (keeper) return keeperToken(keeper);
  const finale = STORY_CHAPTERS.find((c) => c.order === order);
  return won && finale ? elementToken(finale.element) : "var(--ink-3)";
}
