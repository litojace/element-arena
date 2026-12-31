import type { StoryFoe } from "../types.js";

/**
 * A stage's foes, with `health` times their own in its Encore, so a skilled
 * player wins 55-70% of it. The numbers are measured: each chapter's page in
 * docs/ (story-chapter-<n>.md) has them.
 */
export const inEncore = (health: number, foes: StoryFoe[]): StoryFoe[] =>
  foes.map((foe) => ({ ...foe, encoreHealth: health }));
