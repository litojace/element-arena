import { TIER_COLORS } from "../../../../packages/shared/src/cosmetic-tier";
import type { PlazaFishRarity } from "../../../../packages/shared/src/plaza";

/**
 * A fish tier's colour wherever the Plaza's canvas signals the tier: the
 * sparkles round a leaping fish, the fight's "how close" bar and the
 * reel's hub. They are the Shop's and the titles' rarity colours
 * (TIER_COLORS, ui/tokens.css --r-*), so a Rare reads as the same Rare on
 * the line, in the Fish book and in the Shop (coordinator for the owner,
 * 28 Nov 2026). Uncommon has no Shop tier: it is the fish's own green,
 * the one themes/poster/rarity.css gives the Fish book. The fish's bodies
 * keep the shared table's colours (PLAZA_FISH_RARITY): those are art.
 */
export const FISH_TIER_COLOR: Record<PlazaFishRarity, string> = {
  common: TIER_COLORS.common,
  uncommon: "#4fbf86",
  rare: TIER_COLORS.rare,
  legendary: TIER_COLORS.legendary,
};
