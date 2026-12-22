/**
 * How a story region is named and coloured wherever it shows (the world
 * map, its Notebook, the player card's stamps): its name, its note
 * (DO … TI) and its Keeper's roster colour, by the chapter's place in the
 * story's order.
 */
import { RAID_BOSSES } from "../../../../../packages/shared/src/raid-roster";
import { t, type MessageKey } from "../../i18n";
import { WORLD_REGIONS } from "./world-regions";

/** The finale's region has no name, note or Keeper to give away. */
const named = (order: number) => order <= 7;

export const regionName = (order: number) =>
  named(order) ? t(`storymap.region.${order}` as MessageKey) : "???";
export const regionNote = (order: number) =>
  named(order) ? t(`storymap.note.${order}` as MessageKey) : "?";
export function regionColor(order: number) {
  const keeper = WORLD_REGIONS.find((r) => r.order === order)?.keeper;
  return keeper ? RAID_BOSSES[keeper].color : "var(--ink-3)";
}
