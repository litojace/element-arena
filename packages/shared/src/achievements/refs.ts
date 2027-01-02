/**
 * The name a claim is made and stored under: "<card>:<step>". A step is
 * "wins:10", a milestone "medals:25", a section's gift "section:battle".
 * The database keeps one row a player, card and step
 * (arena_achievement_claims), so a ref is never used again for another goal.
 */
import type {
  AchievementCard,
  AchievementMilestone,
  AchievementSectionGift,
  AchievementStep,
} from "./types.js";

/** Card names the refs of milestones and section gifts take for themselves. */
export const GIFT_CARDS = { milestone: "medals", section: "section" } as const;

export const ACHIEVEMENT_REF = /^[a-z][a-z0-9-]{0,39}:[a-z0-9][a-z0-9-]{0,23}$/;

export const stepRef = (
  card: Pick<AchievementCard, "id">,
  step: Pick<AchievementStep, "at" | "key">,
) => `${card.id}:${step.key ?? step.at}`;
export const milestoneRef = (m: Pick<AchievementMilestone, "medals" | "key">) =>
  `${GIFT_CARDS.milestone}:${m.key ?? m.medals}`;
export const sectionRef = (g: Pick<AchievementSectionGift, "section">) =>
  `${GIFT_CARDS.section}:${g.section}`;
