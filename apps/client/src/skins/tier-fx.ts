import type Phaser from "phaser";
import {
  cosmeticTier,
  tierRank,
  type CosmeticTier,
} from "../../../../packages/shared/src/cosmetic-tier";
import { JOURNEY_ITEM_BY_ID } from "../../../../packages/shared/src/journey";
import type { FxParticle } from "./skin-fx";
import { sparkle } from "./skin-fx";
import { floorShock } from "./entrance-floor";

/**
 * Rarity flourishes layered on top of each entrance and victory, so a pricier
 * or harder-won piece looks grander at a glance (the idea behind prestige
 * effects in League of Legends or Fortnite's rarity tiers). Auras carry their
 * richness themselves (auras/).
 *
 *   Epic       a shockwave
 *   Legendary  + a pillar of light, light rays behind a victory
 *   Mythic     + double shockwaves in two colours, a crown of light
 *
 * Shapes are plain Graphics calls (no filters), cheap enough for every
 * fighter on screen; the Shop thumbnails draw the same code.
 */
type G = Phaser.GameObjects.Graphics;
type Emit = (p: FxParticle) => void;
const TAU = Math.PI * 2;

/** Each piece's main and accent colours, taken from its own effect. */
const PALETTE: Record<string, [number, number]> = {
  "candy-entrance": [0xff6fa8, 0x6fd6ff],
  "galaxy-entrance": [0xc86bff, 0x9fd8ff],
  "retro-entrance": [0x2ff3ff, 0xff4fd8],
  "festival-entrance": [0xff4f4f, 0xffd65b],
  "garden-entrance": [0xff6fa0, 0x8fe06a],
  "winter-entrance": [0xbfe8ff, 0xffffff],
  "seaside-entrance": [0xf2c98a, 0x7fe0d8],
  "steamworks-entrance": [0xe0a23a, 0xf4f1e6],
  "smoke-entrance": [0x8a93a6, 0x9be07a],
  "rainbow-entrance": [0xff4f5a, 0x4fb6ff],
  "bubble-entrance": [0xcff6ff, 0xffc8f0],
  "portal-entrance": [0x9a5cff, 0x4de8d8],
  "lightning-strike": [0x8edfff, 0xffe18b],
  firefall: [0xff8765, 0xffd28b],
  sunburst: [0xffd778, 0xffffff],
  dreamdrift: [0xc9a3ff, 0x92efdb],
  riptide: [0x7fe9ff, 0xe6fbff],
  shadowstep: [0x8f7bd8, 0xffd65b],
  mountainborn: [0xffd28c, 0x9b8466],
  "candy-victory": [0xff6fa8, 0xffd65b],
  "retro-victory": [0x2ff3ff, 0xffd65b],
  "festival-victory": [0xff4f4f, 0xffd65b],
  "garden-victory": [0xff6fa0, 0xfff0f5],
  "winter-victory": [0xbfe8ff, 0xffffff],
  "seaside-victory": [0xff8a4c, 0xffd36b],
  "steamworks-victory": [0xe0a23a, 0xffe6a6],
  "balloon-victory": [0xff4f6a, 0xffd65b],
  "disco-victory": [0xff4fd8, 0x4fb6ff],
  "trophy-victory": [0xf2c14e, 0xfff3c4],
  splashdown: [0x7fe9ff, 0xe6fbff],
  "twin-spark": [0xffe18b, 0x8edfff],
  "feather-fall": [0xffd28b, 0xe77f5c],
  "rainbow-fan": [0xffd778, 0x80e1ff],
  "sweet-dreams": [0xc9a3ff, 0xffdf8d],
  "crescent-bow": [0xffd65b, 0xfff1c2],
  "rockslide-flex": [0xffd28c, 0x9b8466],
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

/**
 * Behind and around a victory (t seconds in; call each frame). All of it on
 * `under`, behind the fighter, so it never covers the champion's face.
 */
export function victoryFlourish(
  under: G,
  emit: Emit,
  chance: (rate: number, dt: number) => boolean,
  id: string,
  x: number,
  y: number,
  sc: number,
  t: number,
  dt: number,
) {
  if (t > 3) return;
  const tier = cosmeticTier(id);
  if (!at(tier, "epic")) return;
  const [main, accent] = palette(id);
  const fade = t > 2.4 ? Math.max(0, 1 - (t - 2.4) / 0.6) : Math.min(1, t / 0.25);
  if (chance(12, dt))
    emit({ x: x + (Math.random() - 0.5) * 140 * sc, y: y - (40 + Math.random() * 90) * sc, vx: 0, vy: 20, life: 0.9, size: 2.6 * sc, color: Math.random() < 0.5 ? main : 0xffffff, shape: "star", behind: true });
  if (!at(tier, "legendary")) return;
  // A ring of light pulses out once, and a few slender rays, long and
  // short, turn slowly behind the fighter. (Until 26 Nov, twelve broad
  // wedges: a striped fan behind every raid finale that looked dated and
  // painted five times the fill.)
  const cy = y - 40 * sc;
  const pulse = Math.max(0, Math.min(1, (t - 0.05) / 0.55));
  if (pulse > 0 && pulse < 1)
    under
      .lineStyle(3 * sc * (1 - pulse) + 0.5 * sc, main, 0.6 * (1 - pulse))
      .strokeCircle(x, cy, (24 + 72 * (1 - (1 - pulse) ** 2)) * sc);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + t * 0.3,
      r = (i % 2 ? 78 : 112) * sc,
      w = 0.045;
    under.fillStyle(i % 2 ? accent : main, 0.14 * fade).fillTriangle(
      x,
      cy,
      x + Math.cos(a - w) * r,
      cy + Math.sin(a - w) * r,
      x + Math.cos(a + w) * r,
      cy + Math.sin(a + w) * r,
    );
  }
  under.fillStyle(0xffffff, 0.1 * fade).fillCircle(x, cy, 26 * sc);
  if (!at(tier, "mythic")) return;
  // A crown of prismatic light above the head.
  const hy = y - 112 * sc;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.42;
    const px = x + Math.cos(a) * 26 * sc,
      py = hy + 18 * sc + Math.sin(a) * 18 * sc;
    sparkle(under, px, py, (3.6 + Math.sin(t * 6 + i) * 0.8) * sc, PRISM[i], fade);
  }
  under.lineStyle(2 * sc, PRISM[Math.floor(t * 4) % PRISM.length], 0.8 * fade).strokeEllipse(x, hy + 22 * sc, 56 * sc, 14 * sc);
}
