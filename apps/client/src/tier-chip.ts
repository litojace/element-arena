import {
  cosmeticTier,
  type CosmeticTier,
} from "../../../packages/shared/src/cosmetic-tier";
import { titleTier } from "../../../packages/shared/src/title-tier";
import { rarityName } from "./ui/components";

/** A small rarity label (colour from cosmetic-fx.css [data-tier]). */
export function tierChip(id: string, stars = 0) {
  return chip(cosmeticTier(id, stars));
}
/** A title's rarity label, by its English name (title-tier.ts). */
export function titleTierChip(name: string) {
  return chip(titleTier(name));
}
const chip = (tier: CosmeticTier) =>
  `<span class="tier-chip" data-tier="${tier}">${rarityName(tier)}</span>`;
