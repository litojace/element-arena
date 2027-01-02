import type { CosmeticTier } from "../cosmetic-tier.js";
import type { PetSpecies } from "../pets.js";

/**
 * The new things to wear that milestones and finished sections give: what the
 * database's rows are made from. None is sold.
 *
 * As with the Spire's prizes (spire-items.ts), `drawn` says its art is in the
 * game. Until then it has no row, and a claim owes it: the migration that adds
 * the row gives it to everyone who claimed (docs/achievements-server.md).
 */
export interface AchievementItem {
  id: string;
  slot: "frame" | "entrance" | "aura" | "victory" | "stickers" | "pet-look";
  name: string;
  tier: CosmeticTier;
  drawn: boolean;
  /** The pet a `pet-look` is for. */
  species?: PetSpecies;
}
const item = (
  id: string,
  slot: AchievementItem["slot"],
  tier: CosmeticTier,
  name: string,
  more: Partial<AchievementItem> = {},
): AchievementItem => ({ id, slot, tier, name, drawn: false, ...more });

export const ACHIEVEMENT_ITEMS: readonly AchievementItem[] = [
  // Milestones
  item("trophy-shelf-frame", "frame", "rare", "Trophy Shelf frame", {
    drawn: true,
  }),
  item("stickers-medal-moods", "stickers", "rare", "Medal Moods", {
    drawn: true,
  }),
  item("winners-podium-entrance", "entrance", "epic", "Winners' Podium", {
    drawn: true,
  }),
  item("pet-quillpup-parade-day", "pet-look", "epic", "Parade Day", {
    species: "quillpup",
  }),
  item("champions-belt-aura", "aura", "legendary", "Champion's Belt aura", {
    drawn: true,
  }),
  item("museum-piece-frame", "frame", "legendary", "Museum Piece frame", {
    drawn: true,
  }),
  item("hall-of-fame-victory", "victory", "mythic", "Hall of Fame", {
    drawn: true,
  }),
  // Finished sections
  item("packed-bag-frame", "frame", "epic", "Packed Bag frame", {
    drawn: true,
  }),
  item("undisputed-frame", "frame", "legendary", "Ringside frame", {
    drawn: true,
  }),
  item("eight-courts-frame", "frame", "epic", "Eight Courts frame", {
    drawn: true,
  }),
  item("whole-crew-frame", "frame", "legendary", "Whole Crew frame", {
    drawn: true,
  }),
  item("seven-bosses-frame", "frame", "legendary", "Seven Bosses frame", {
    drawn: true,
  }),
  item("above-the-clouds-frame", "frame", "legendary", "Cloud Nine frame", {
    drawn: true,
  }),
  item("storybook-frame", "frame", "legendary", "Storybook frame", {
    drawn: true,
  }),
  item("plaza-mayor-frame", "frame", "legendary", "Mayor's Chain frame", {
    drawn: true,
  }),
  item("heart-of-the-party-frame", "frame", "legendary", "Party Time frame", {
    drawn: true,
  }),
];
