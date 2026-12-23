import type { AuraStage, DrawAura } from "./aura-kit";
import { drawGear } from "./gear";
import { drawNorthernLights } from "./northern-lights";
import { drawSprinkle } from "./sprinkle";

/** A Shop aura: its drawing, and how high over the floor it reaches (aura
 *  units), so a card can show it as large as it fits. */
interface ShopAura {
  draw: DrawAura;
  up: number;
}
/**
 * The Shop's auras, a drawing each (docs/shop-auras.md). Each carries its
 * rarity's richness itself: no shared flourish goes on top (tier-fx.ts).
 */
export const SHOP_AURAS: Record<string, ShopAura> = {
  "candy-aura": { draw: drawSprinkle, up: 32 },
  "steamworks-aura": { draw: drawGear, up: 40 },
  "borealis-aura": { draw: drawNorthernLights, up: 96 },
};
export const isShopAura = (id: string) => id in SHOP_AURAS;
/** Draw a Shop aura. False if the id isn't one. */
export function drawShopAura(id: string, s: AuraStage) {
  const aura = SHOP_AURAS[id];
  if (!aura) return false;
  aura.draw(s);
  return true;
}

/** An aura's box on a card, in aura units: `feet` is where the floor's middle
 *  lies in it, from the top. */
export interface AuraFrame {
  w: number;
  h: number;
  feet: number;
}
/** Every other aura's box, the one all auras had. */
const COMMON_FRAME: AuraFrame = { w: 128 / 0.86, h: 110, feet: 0.65 };
/** Room beside and under a Shop aura on the menus' flat floor. */
const MARGIN = { side: 72, under: 20, over: 5 };
export function auraFrame(id: string): AuraFrame {
  const aura = SHOP_AURAS[id];
  if (!aura) return COMMON_FRAME;
  const h = aura.up + MARGIN.over + MARGIN.under;
  return { w: MARGIN.side * 2, h, feet: 1 - MARGIN.under / h };
}
