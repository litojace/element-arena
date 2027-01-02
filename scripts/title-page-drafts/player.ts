import type { RaidBossId } from "../../packages/shared/src/raid-roster";

/** A made-up player in the middle of it all. Achievement counts are the
 *  Achievements drafts' own (achievement-drafts/player.ts). */
export const CLEARS: Partial<Record<RaidBossId, number>> = {
  grumblecrag: 12,
  tidewyrm: 4,
  gloomshade: 3,
  somnara: 2,
  prismatail: 1,
  "storm-twins": 2,
};
export const LEVEL = 12;
export const RATING = 1110;
export const MASTERY: Record<string, number> = {
  voltkit: 74,
  mossloth: 41,
  lumoth: 22,
  cindrake: 15,
};
/** Won by deeds no count tells. */
export const ALSO_WON = new Set([
  "Lone Mountain",
  "Avalanche",
  "Mountain Guardian",
  "Rival Slayer",
  "Steady Paws",
  "Green Thumb",
  "Master Grower",
  "Better Together",
  "Squad Goals",
]);
export const KEEPERS = 4;
export const WORN = "Mountain Conqueror";
/** Won since the page was last open. */
export const FRESH = new Set(["Lone Mountain", "Pond Pal"]);
