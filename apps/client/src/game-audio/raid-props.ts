import type { RaidCue } from "./raid-tracker";
import { inkpurrProps } from "./props/inkpurr";
import type { Look } from "./props/look";
import { lumiwickProps } from "./props/lumiwick";
import { prismellProps } from "./props/prismell";
import { snoozakuProps } from "./props/snoozaku";
import { stormTwinsProps } from "./props/storm-twins";
import { tidelotlProps } from "./props/tidelotl";

/**
 * What a boss leaves on the court or on a raider (rings, bubbles, a dream, a
 * beam, a mark), read from two snapshots: it comes, takes a step or goes.
 * Each boss's are in props/; which of them sound is its own list (bosses/).
 */
export function propCues(look: Look): RaidCue[] {
  if (look.raid.result || look.next.phase !== "playing") return [];
  return [
    ...tidelotlProps(look),
    ...inkpurrProps(look),
    ...snoozakuProps(look),
    ...prismellProps(look),
    ...lumiwickProps(look),
    ...stormTwinsProps(look),
  ];
}
