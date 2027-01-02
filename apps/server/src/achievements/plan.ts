/**
 * The catalogue as the database takes it with each call
 * (arena_achievement_standing and arena_claim_achievements): every step a
 * medal with its ref, metric and number, every milestone and section gift
 * with what it waits for, and what each pays.
 */
import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENT_SECTION_GIFTS,
  ACHIEVEMENTS,
} from "../../../../packages/shared/src/achievements/catalogue.js";
import {
  milestoneRef,
  sectionRef,
  stepRef,
} from "../../../../packages/shared/src/achievements/refs.js";
import type {
  AchievementCard,
  AchievementGift,
  AchievementMilestone,
  AchievementSectionGift,
} from "../../../../packages/shared/src/achievements/types.js";
import { metricSpec, type MetricSpec } from "./metrics.js";
import { SECRETS, type SecretCard } from "./secrets.js";

interface Pays {
  ref: string;
  coins: number;
  titles: readonly string[];
  items: readonly string[];
}
export interface AchievementPlan {
  metrics: Record<string, MetricSpec>;
  medals: (Pays & { metric: string; at: number })[];
  gifts: (Pays & { medals: number; cards: readonly string[] })[];
}
export interface AchievementCatalogue {
  cards: readonly AchievementCard[];
  milestones: readonly AchievementMilestone[];
  sections: readonly AchievementSectionGift[];
  secrets: readonly SecretCard[];
}
export const CATALOGUE: AchievementCatalogue = {
  cards: ACHIEVEMENTS,
  milestones: ACHIEVEMENT_MILESTONES,
  sections: ACHIEVEMENT_SECTION_GIFTS,
  secrets: SECRETS,
};

const pays = (ref: string, coins: number, gift?: AchievementGift): Pays => ({
  ref,
  coins,
  titles: gift?.titles ?? [],
  items: gift?.items ?? [],
});

/** One card's steps as the database counts and pays them. */
export const medalsOf = (
  card: Pick<AchievementCard, "id" | "metric" | "steps">,
) =>
  card.steps.map((step) => ({
    ...pays(stepRef(card, step), step.coins, step.gift),
    metric: card.metric,
    at: step.at,
  }));

export function achievementPlan(
  catalogue: AchievementCatalogue = CATALOGUE,
): AchievementPlan {
  const cards = [...catalogue.cards, ...catalogue.secrets];
  return {
    metrics: Object.fromEntries(
      cards.map((c) => [c.metric, metricSpec(c.metric)]),
    ),
    medals: cards.flatMap(medalsOf),
    gifts: [
      ...catalogue.milestones.map((m) => ({
        ...pays(milestoneRef(m), m.coins, {
          titles: [m.title],
          items: m.item ? [m.item.id] : [],
        }),
        medals: m.medals,
        cards: m.needs ?? [],
      })),
      ...catalogue.sections.map((g) => ({
        ...pays(sectionRef(g), g.coins, g),
        medals: 0,
        cards: catalogue.cards
          .filter((c) => c.section === g.section)
          .map((c) => c.id),
      })),
    ],
  };
}
