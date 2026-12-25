/**
 * The cosmetics a match's XP reached (a level milestone's, a season tier's
 * piece), handed over on the reward reveal (match-results.ts revealWon).
 */
import {
  JOURNEY_ITEM_BY_ID,
  LEVEL_MILESTONES,
  seasonReward,
  seasonRules,
  type Journey,
} from "../../../../packages/shared/src/journey";
import type { XpAward } from "../adventure-ui";
import { rewardName } from "../cosmetic-names";
import { t } from "../i18n";
import type { RevealItem } from "../reward-reveal";

/**
 * The cosmetics this award reached, in the order they came: the level
 * milestones it passed, then the season tiers' pieces (the tier math is the
 * season tile's). Each is yours from then on, so it can go straight on.
 */
export function wonItems(j: Journey, a: XpAward): string[] {
  const level = LEVEL_MILESTONES.filter(
    (m) => m.item && m.level > a.before && m.level <= a.after,
  ).map((m) => m.item!);
  const rules = seasonRules(j.season);
  const tierOf = (xp: number) =>
    Math.min(rules.tiers, Math.floor(Math.max(0, xp) / rules.tierXp));
  const season: string[] = [];
  for (
    let t = tierOf(j.season.xp - a.gained) + 1;
    t <= tierOf(j.season.xp);
    t++
  ) {
    const item = seasonReward(t, j.season.id, rules).item;
    if (item) season.push(item);
  }
  return [...level, ...season].filter((id) => JOURNEY_ITEM_BY_ID[id]);
}
/**
 * The cosmetics this award reached, as the reward reveal shows them (the
 * same card as a raid reward's, with Equip now): where each came from, in
 * its own colour.
 */
export function wonReveal(j: Journey, a: XpAward): RevealItem[] {
  const levels = new Map<string, number>(
    LEVEL_MILESTONES.filter((m) => m.item).map((m) => [m.item!, m.level]),
  );
  const rules = seasonRules(j.season);
  return wonItems(j, a).map((id) => {
    const item = JOURNEY_ITEM_BY_ID[id];
    const level = levels.get(id);
    const tier =
      level === undefined
        ? rules.itemTiers.find(
            (t) => seasonReward(t, j.season.id, rules).item === id,
          )
        : undefined;
    return {
      id,
      slot: item.slot,
      name: rewardName(item),
      source:
        level !== undefined
          ? t("results.source.level", { level })
          : t("results.source.season", { tier: String(tier) }),
      color: item.color,
    };
  });
}
