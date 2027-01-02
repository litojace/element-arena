import { tierRank } from "../cosmetic-tier.js";
import { ACHIEVEMENT_MILESTONES, ACHIEVEMENTS } from "./catalogue.js";
import type { AchievementCard, AchievementMilestone } from "./types.js";

/** How far a player is: what the server counted, by metric. */
export type AchievementCounts = Readonly<Record<string, number>>;

/** Steps done on a card. */
export const stepsDone = (card: AchievementCard, counts: AchievementCounts) =>
  card.steps.filter((s) => (counts[card.metric] ?? 0) >= s.at).length;

/** Medals in all: one a step. */
export const MEDALS_IN_ALL = ACHIEVEMENTS.reduce(
  (sum, c) => sum + c.steps.length,
  0,
);

export const medalsDone = (counts: AchievementCounts) =>
  ACHIEVEMENTS.reduce((sum, c) => sum + stepsDone(c, counts), 0);

/** A milestone's count is reached and the cards it names are finished. */
export const milestoneReached = (
  m: AchievementMilestone,
  counts: AchievementCounts,
) =>
  medalsDone(counts) >= m.medals &&
  (m.needs ?? []).every((id) => {
    const card = ACHIEVEMENTS.find((c) => c.id === id);
    return !!card && stepsDone(card, counts) === card.steps.length;
  });

/** New coins of every step, and of every milestone. */
export const NEW_COINS_IN_ALL = {
  steps: ACHIEVEMENTS.flatMap((c) => c.steps).reduce((s, x) => s + x.coins, 0),
  milestones: ACHIEVEMENT_MILESTONES.reduce((s, m) => s + m.coins, 0),
};

/** A card's steps never get easier as they go up. */
export const risesInOrder = (card: AchievementCard) =>
  card.steps.every(
    (s, i, all) =>
      i === 0 ||
      (s.at > all[i - 1].at && tierRank(s.tier) >= tierRank(all[i - 1].tier)),
  );
