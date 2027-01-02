import { LEAST_FLAT, type AuraStage, type DrawAura } from "./aura-kit";
import { drawAstral } from "./astral";
import { drawChampionsBelt } from "./champions-belt";
import { drawCrystal } from "./crystal";
import { drawEighthNote } from "./eighth-note";
import { drawEmber } from "./ember";
import { drawFirefly } from "./firefly";
import { drawFounder } from "./founder";
import { drawGear } from "./gear";
import { drawHalo } from "./halo";
import { drawLantern } from "./lantern";
import { drawLullaby } from "./lullaby";
import { drawMountain } from "./mountain";
import { drawMusic } from "./music";
import { drawNebula } from "./nebula";
import { drawNorthernLights } from "./northern-lights";
import { drawPetal } from "./petal";
import { drawPixelHeart } from "./pixel-heart";
import { drawRooftop } from "./rooftop";
import { drawRune } from "./rune";
import { drawSeashell } from "./seashell";
import { drawSeasonAstral } from "./season-astral";
import { drawSeasonAurora } from "./season-aurora";
import { drawSeasonEmber } from "./season-ember";
import { drawSeasonTide } from "./season-tide";
import { drawNightmote } from "./nightmote";
import { drawSnowflake } from "./snowflake";
import { drawSolar } from "./solar";
import { drawSpark } from "./spark";
import { drawSprinkle } from "./sprinkle";
import { drawTidal } from "./tidal";
import { drawTrailblazer } from "./trailblazer";

/** How far an aura on a card reaches from the floor's middle, in aura units. */
interface Reach {
  side: number;
  up: number;
  down: number;
}
/** An aura: its drawing, and its reach at CARD_FLAT, so a card can show it as
 *  large as it fits (shop-auras.test.ts holds it to that). */
interface DrawnAura {
  draw: DrawAura;
  card: Reach;
}
/**
 * The Shop's auras, a drawing each (docs/shop-auras.md). Each carries its
 * rarity's richness itself: nothing shared goes on top.
 */
export const SHOP_AURAS: Record<string, DrawnAura> = {
  "candy-aura": { draw: drawSprinkle, card: { side: 64, up: 38, down: 29 } },
  "retro-aura": { draw: drawPixelHeart, card: { side: 55, up: 37, down: 24 } },
  "garden-aura": { draw: drawPetal, card: { side: 60, up: 48, down: 27 } },
  "seaside-aura": { draw: drawSeashell, card: { side: 67, up: 43, down: 26 } },
  "firefly-aura": { draw: drawFirefly, card: { side: 62, up: 43, down: 27 } },
  "music-aura": { draw: drawMusic, card: { side: 57, up: 44, down: 26 } },
  "festival-aura": { draw: drawLantern, card: { side: 71, up: 43, down: 29 } },
  "winter-aura": { draw: drawSnowflake, card: { side: 61, up: 38, down: 29 } },
  "steamworks-aura": { draw: drawGear, card: { side: 58, up: 43, down: 26 } },
  "crystal-aura": { draw: drawCrystal, card: { side: 62, up: 48, down: 27 } },
  "rune-aura": { draw: drawRune, card: { side: 58, up: 36, down: 27 } },
  "galaxy-aura": { draw: drawNebula, card: { side: 70, up: 49, down: 27 } },
  "borealis-aura": {
    draw: drawNorthernLights,
    card: { side: 66, up: 125, down: 27 },
  },
};
/** The auras players earn, in raids, by level and in seasons. */
export const EARNED_AURAS: Record<string, DrawnAura> = {
  "mountain-aura": {
    draw: drawMountain,
    card: { side: 69, up: 58, down: 29 },
  },
  "lullaby-aura": { draw: drawLullaby, card: { side: 64, up: 37, down: 30 } },
  "astral-aura": { draw: drawAstral, card: { side: 67, up: 53, down: 29 } },
  "halo-aura": { draw: drawHalo, card: { side: 65, up: 40, down: 29 } },
  "ember-aura": { draw: drawEmber, card: { side: 62, up: 59, down: 28 } },
  "tidal-aura": { draw: drawTidal, card: { side: 65, up: 53, down: 28 } },
  "trailblazer-aura": {
    draw: drawTrailblazer,
    card: { side: 63, up: 52, down: 29 },
  },
  "spark-aura": { draw: drawSpark, card: { side: 63, up: 46, down: 30 } },
  nightmote: { draw: drawNightmote, card: { side: 68, up: 35, down: 29 } },
  "solar-aura": { draw: drawSolar, card: { side: 69, up: 48, down: 28 } },
  // The story's finale (docs/story-rewards.md).
  "eighth-note-aura": {
    draw: drawEighthNote,
    card: { side: 69, up: 46, down: 30 },
  },
  // The Spire's 40th floor (packages/shared/src/spire-items.ts).
  "spire-rooftop-aura": {
    draw: drawRooftop,
    card: { side: 67, up: 43, down: 33 },
  },
  // For 150 medals (packages/shared/src/achievements/items.ts).
  "champions-belt-aura": {
    draw: drawChampionsBelt,
    card: { side: 70, up: 38, down: 34 },
  },
  "season-aurora-aura": {
    draw: drawSeasonAurora,
    card: { side: 63, up: 41, down: 29 },
  },
  "season-ember-aura": {
    draw: drawSeasonEmber,
    card: { side: 63, up: 48, down: 29 },
  },
  "season-tide-aura": {
    draw: drawSeasonTide,
    card: { side: 56, up: 34, down: 22 },
  },
  "season-astral-aura": {
    draw: drawSeasonAstral,
    card: { side: 51, up: 38, down: 24 },
  },
};
/** The one that comes with the Founder pack (founder-pack.ts, shared). */
export const PACK_AURAS: Record<string, DrawnAura> = {
  "founder-aura": { draw: drawFounder, card: { side: 66, up: 43, down: 29 } },
};
/**
 * Every aura with a drawing of its own. Each carries its rarity's richness
 * itself: nothing shared goes on top.
 */
export const AURAS: Record<string, DrawnAura> = {
  ...SHOP_AURAS,
  ...EARNED_AURAS,
  ...PACK_AURAS,
};
/** Draw one of them. False if the id isn't one. */
export function drawAura(id: string, s: AuraStage) {
  const aura = AURAS[id];
  if (!aura) return false;
  aura.draw({ ...s, flat: Math.max(s.flat, LEAST_FLAT) });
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
/** How flat the floor is on such an aura's card. Nobody stands in it there, so
 *  it is seen from higher up than a menu's stage: a doughnut looks like one. */
export const CARD_FLAT = 0.42;
/** Clear of the card's edges, all round. */
const MARGIN = 4;
export function auraFrame(id: string): AuraFrame {
  const reach = AURAS[id]?.card;
  if (!reach) return COMMON_FRAME;
  const h = reach.up + reach.down + MARGIN * 2;
  return {
    w: (reach.side + MARGIN) * 2,
    h,
    feet: (reach.up + MARGIN) / h,
  };
}
