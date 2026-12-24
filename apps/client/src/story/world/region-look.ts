/**
 * A story region's colour wherever it shows (the world map, its Notebook,
 * the player card's stamps): its Keeper's element's, as everywhere else in
 * the game. Its words: region-words.ts.
 */
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../../../../packages/shared/src/raid-roster";
import { WORLD_REGIONS } from "./world-regions";

export const elementToken = (element: string) =>
  `var(--el-${element.toLowerCase()})`;
export const keeperToken = (keeper: RaidBossId) =>
  elementToken(RAID_BOSSES[keeper].element);

/** By the chapter's place in the story's order; the finale has no Keeper. */
export function regionColor(order: number) {
  const keeper = WORLD_REGIONS.find((r) => r.order === order)?.keeper;
  return keeper ? keeperToken(keeper) : "var(--ink-3)";
}
