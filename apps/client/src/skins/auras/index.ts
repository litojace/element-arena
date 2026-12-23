import type { AuraStage, DrawAura } from "./aura-kit";
import { drawGear } from "./gear";
import { drawNorthernLights } from "./northern-lights";
import { drawSprinkle } from "./sprinkle";

/** How far an aura on a card reaches from the floor's middle, in aura units. */
interface Reach {
  side: number;
  up: number;
  down: number;
}
/** A Shop aura: its drawing, and its reach at CARD_FLAT, so a card can show
 *  it as large as it fits (shop-auras.test.ts holds it to that). */
interface ShopAura {
  draw: DrawAura;
  card: Reach;
}
/**
 * The Shop's auras, a drawing each (docs/shop-auras.md). Each carries its
 * rarity's richness itself: no shared flourish goes on top (tier-fx.ts).
 */
export const SHOP_AURAS: Record<string, ShopAura> = {
  "candy-aura": { draw: drawSprinkle, card: { side: 64, up: 42, down: 29 } },
  "steamworks-aura": { draw: drawGear, card: { side: 58, up: 51, down: 26 } },
  "borealis-aura": {
    draw: drawNorthernLights,
    card: { side: 68, up: 120, down: 27 },
  },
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
/** How flat the floor is on a Shop aura's card. Nobody stands in it there, so
 *  it is seen from higher up than a menu's stage: a doughnut looks like one. */
export const CARD_FLAT = 0.42;
/** Clear of the card's edges, all round. */
const MARGIN = 4;
export function auraFrame(id: string): AuraFrame {
  const reach = SHOP_AURAS[id]?.card;
  if (!reach) return COMMON_FRAME;
  const h = reach.up + reach.down + MARGIN * 2;
  return {
    w: (reach.side + MARGIN) * 2,
    h,
    feet: (reach.up + MARGIN) / h,
  };
}
