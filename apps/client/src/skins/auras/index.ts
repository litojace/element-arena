import type { AuraStage, DrawAura } from "./aura-kit";
import { drawGear } from "./gear";
import { drawNorthernLights } from "./northern-lights";
import { drawSprinkle } from "./sprinkle";

/**
 * The Shop's auras, a drawing each (docs/shop-auras.md). Each carries its
 * rarity's richness itself: no shared flourish goes on top (tier-fx.ts).
 */
export const SHOP_AURAS: Record<string, DrawAura> = {
  "candy-aura": drawSprinkle,
  "steamworks-aura": drawGear,
  "borealis-aura": drawNorthernLights,
};
/** Draw a Shop aura. False if the id isn't one. */
export function drawShopAura(id: string, s: AuraStage) {
  const draw = SHOP_AURAS[id];
  if (!draw) return false;
  draw(s);
  return true;
}
