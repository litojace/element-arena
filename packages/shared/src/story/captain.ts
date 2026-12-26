/**
 * An Echo Captain in a match room (a foe with `captain`, types.ts): a
 * Spire captain's size and toughness without its borrowed move. A match has
 * no floor to scale it by (spire.ts, spireScale), so its number is here.
 *
 * Measured on chapter 7's draft T6 (you and Coilemur, a half-damage ally,
 * against two captains; first to two rounds; 36–54 games each; 22 Dec),
 * the captains at Normal, by who sits in the player's seat:
 *
 * | A captain takes | Normal bot | Human-like | Hard bot |
 * | ×1 (no captain) | 65%        | 97%        | 94%      |
 * | ×0.85           | 31%        | 78%        | 81%      |
 * | ×0.75           | 20%        | 78%        | 74%      |
 *
 * With the captains at Hard, ×0.85 leaves a Hard bot 13% (28% at ×1): a
 * row with two captains wants them at Normal.
 */
export const STORY_CAPTAIN = {
  /** The share of a hit a captain takes. */
  takes: 0.85,
} as const;
