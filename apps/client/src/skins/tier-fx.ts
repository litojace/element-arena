import {
  cosmeticTier,
  tierRank,
  type CosmeticTier,
} from "../../../../packages/shared/src/cosmetic-tier";
import { JOURNEY_ITEM_BY_ID } from "../../../../packages/shared/src/journey";
import type { FxParticle } from "./skin-fx";
import { floorShock } from "./entrance-floor";

/**
 * Rarity flourishes layered on top of each entrance without a scene of its own
 * (signature/), so a pricier or harder-won piece looks grander at a glance (the
 * idea behind prestige effects in League of Legends or Fortnite's rarity
 * tiers). Auras and victories carry their richness themselves.
 *
 *   Epic       a shockwave
 *   Legendary  + a pillar of light
 *   Mythic     + double shockwaves in two colours, a crown of light
 *
 * Particles only, cheap enough for every fighter on screen; the Shop
 * thumbnails play the same ones.
 */
type Emit = (p: FxParticle) => void;
const TAU = Math.PI * 2;

/** Each piece's main and accent colours, taken from its own effect. */
const PALETTE: Record<string, [number, number]> = {
  "rainbow-entrance": [0xff4f5a, 0x4fb6ff],
  "lightning-strike": [0x8edfff, 0xffe18b],
  firefall: [0xff8765, 0xffd28b],
  sunburst: [0xffd778, 0xffffff],
  dreamdrift: [0xc9a3ff, 0x92efdb],
  riptide: [0x7fe9ff, 0xe6fbff],
  shadowstep: [0x8f7bd8, 0xffd65b],
  mountainborn: [0xffd28c, 0x9b8466],
};
const PRISM = [0xff7d9c, 0xffd36b, 0x8ff0b5, 0x7fd8ff, 0xb59bff];

export function palette(id: string): [number, number] {
  const known = PALETTE[id];
  if (known) return known;
  const journey = JOURNEY_ITEM_BY_ID[id];
  if (journey)
    return [parseInt(journey.color.slice(1), 16), parseInt(journey.accent.slice(1), 16)];
  return [0xffffff, 0xffd65b];
}
const at = (t: CosmeticTier, min: CosmeticTier) => tierRank(t) >= tierRank(min);

/** Extra bursts when an entrance plays (call after the item's own). */
export function entranceFlourish(emit: Emit, id: string, x: number, y: number, sc: number) {
  const tier = cosmeticTier(id);
  if (!at(tier, "epic")) return;
  const [main, accent] = palette(id);
  floorShock(emit, x, y, sc, { life: 0.55, size: 7 * sc, color: accent });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    emit({ x: x + Math.cos(a) * 20 * sc, y: y - 30 * sc, vx: Math.cos(a) * 70, vy: Math.sin(a) * 50 - 40, life: 0.8, size: 2.6 * sc, color: i % 2 ? main : 0xffffff, shape: "star" });
  }
  if (!at(tier, "legendary")) return;
  emit({ x, y, vx: 0, vy: 0, life: 0.9, size: 9 * sc, color: main, shape: "beam" });
  for (let i = 0; i < 10; i++)
    emit({ x: x + (Math.random() - 0.5) * 30 * sc, y: y - Math.random() * 20 * sc, vx: (Math.random() - 0.5) * 20, vy: -120 - Math.random() * 80, life: 0.9, size: 2.4 * sc, color: i % 2 ? 0xffffff : accent, shape: "star" });
  if (!at(tier, "mythic")) return;
  floorShock(emit, x, y, sc, { life: 0.75, size: 5 * sc, color: PRISM[1] });
  floorShock(emit, x, y, sc, { life: 1.0, size: 10 * sc, color: PRISM[3] });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    emit({ x, y: y - 40 * sc, vx: Math.cos(a) * 160, vy: Math.sin(a) * 120, life: 0.8, size: 3 * sc, color: PRISM[i % PRISM.length], shape: "spark" });
  }
}
