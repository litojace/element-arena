/**
 * Drafted cast sounds for three champions (docs/audio/skill-sfx-proposal):
 * one sound per skill, by ability id. Not played in the game yet: the
 * proposal waits for the owner. Each is a plain SfxRecipe, so it plays
 * through apps/client/src/sfx.ts as every effect does (synthesized, no
 * files), within its limits (8 layers, 1.6 s).
 *
 * Gains are loudness trims fitted by render.spec.ts so each slot sits where
 * today's do on a phone (basic about −4 dB under a skill, ultimate about
 * +4 dB over it): see the README's "Loudness" table.
 */
import type { SfxRecipe } from "../../apps/client/src/sfx";
import { crack, glass, noise, ping, thump, tone } from "./instruments";

/** Voltkit's motif: a rising fourth, E6 then A6 ("bip-bip"). */
const VOLT = [1319, 1760] as const;
/** Glacelle's motif: a falling minor third, B6 then G#6 ("ting-ting"). */
const ICE = [1976, 1661] as const;

export const DRAFT_SOUNDS: Record<string, SfxRecipe> = {
  // ── Voltkit: sugar glider, Electric. Bright, zippy chirps and crackle. ──
  // A tiny "tsip": a square chirp down, a crackle, a glint.
  "spark-dart": {
    gain: 1.36,
    layers: [
      tone("square", 1500, 950, 0.09, 0.35, {
        wobble: { rate: 45, depth: 0.05 },
        filter: { type: "lowpass", from: 6000, to: 3000 },
      }),
      crack(0, 0.04, 0.25, 6000),
      ping(2400, 0, 0.06, 0.12),
    ],
  },
  // "TZEW!" then the motif as the paralysis locks.
  "static-lance": {
    gain: 1.19,
    layers: [
      tone("square", 2000, 420, 0.2, 0.45, {
        wobble: { rate: 38, depth: 0.1 },
        filter: { type: "lowpass", from: 9000, to: 2000 },
      }),
      tone("sawtooth", 1000, 210, 0.2, 0.2, {
        detune: 12,
        filter: { type: "lowpass", from: 5000, to: 1200 },
      }),
      noise("highpass", 3500, 2200, 0.18, 0.35, {
        flutter: { rate: 60, depth: 0.85 },
      }),
      ping(VOLT[0], 0.16, 0.14, 0.16),
      ping(VOLT[1], 0.21, 0.16, 0.14),
    ],
  },
  // A metal rod clinks into the ground, then the line hums and crackles.
  "lightning-rod": {
    gain: 1.56,
    layers: [
      ...glass(2200, 0, 0.22, 0.3),
      thump(500, 160, 0, 0.08, 0.35),
      tone("square", 110, 130, 0.5, 0.22, {
        at: 0.05,
        attack: 0.06,
        hold: 0.4,
        filter: { type: "lowpass", from: 900, to: 1300 },
        flutter: { rate: 50, depth: 0.6 },
      }),
      noise("highpass", 4000, 6000, 0.45, 0.14, {
        at: 0.05,
        hold: 0.3,
        flutter: { rate: 55, depth: 0.9 },
      }),
    ],
  },
  // "Pop!" then "wheee": a shove and a rising glide.
  "static-glide": {
    gain: 2.46,
    layers: [
      thump(900, 180, 0, 0.07, 0.45),
      noise("bandpass", 2500, 1200, 0.06, 0.4),
      noise("bandpass", 600, 3200, 0.42, 0.3, { at: 0.05, attack: 0.08 }),
      tone("sine", 700, 1500, 0.38, 0.16, {
        at: 0.08,
        attack: 0.04,
        wobble: { rate: 7, depth: 0.02 },
      }),
      ping(VOLT[0], 0.3, 0.15, 0.1),
      ping(VOLT[1], 0.36, 0.18, 0.1),
    ],
  },
  // Ultimate: static charges up, a thunder crack, a rolling boom, the motif on top.
  thunderstorm: {
    gain: 2.39,
    layers: [
      tone("square", 180, 1400, 0.42, 0.4, {
        attack: 0.05,
        wobble: { rate: 30, depth: 0.08 },
        filter: { type: "lowpass", from: 900, to: 6000 },
      }),
      noise("highpass", 2000, 5000, 0.42, 0.15, {
        attack: 0.1,
        flutter: { rate: 50, depth: 0.9 },
      }),
      crack(0.42, 0.09, 0.5, 4000),
      thump(220, 45, 0.42, 0.85, 0.25),
      noise("lowpass", 2500, 250, 0.9, 0.85, {
        at: 0.44,
        flutter: { rate: 14, depth: 0.5 },
      }),
      ping(VOLT[0], 0.44, 0.3, 0.13),
      ping(VOLT[1], 0.5, 0.5, 0.13),
    ],
  },

  // ── Pyranda: red panda, Fire, artillery. Warm "pomf"s, popcorn pops. ──
  // A soft "fwump" and a crackle.
  "ember-lob": {
    gain: 1.06,
    layers: [
      thump(320, 150, 0, 0.11, 0.45),
      noise("bandpass", 1600, 900, 0.1, 0.3, {
        flutter: { rate: 23, depth: 0.6 },
      }),
      tone("triangle", 880, 1100, 0.07, 0.1),
    ],
  },
  // "THOOMP" out of the tube, then a falling whistle as it arcs over walls.
  "chestnut-mortar": {
    gain: 1.97,
    layers: [
      thump(300, 60, 0, 0.2, 0.35),
      noise("lowpass", 2000, 400, 0.14, 0.55),
      tone("sine", 1700, 1050, 0.38, 0.2, {
        at: 0.08,
        attack: 0.03,
        wobble: { rate: 9, depth: 0.01 },
      }),
      noise("bandpass", 1800, 1200, 0.3, 0.12, {
        at: 0.08,
        flutter: { rate: 23, depth: 0.6 },
      }),
    ],
  },
  // A toss, then coals popping like popcorn on a sizzle.
  "hot-coals": {
    gain: 2.46,
    layers: [
      thump(260, 120, 0, 0.08, 0.3),
      tone("triangle", 1300, 700, 0.04, 0.25),
      tone("triangle", 1700, 900, 0.04, 0.2, { at: 0.07 }),
      tone("triangle", 1100, 600, 0.04, 0.2, { at: 0.13 }),
      tone("triangle", 1500, 800, 0.04, 0.18, { at: 0.2 }),
      noise("highpass", 3500, 5000, 0.45, 0.3, {
        at: 0.03,
        attack: 0.04,
        hold: 0.3,
        flutter: { rate: 35, depth: 0.8 },
      }),
    ],
  },
  // "FWOOM": a wall of flame rises and holds.
  "ember-curtain": {
    gain: 2.23,
    layers: [
      thump(180, 70, 0, 0.15, 0.35),
      noise("bandpass", 350, 2600, 0.55, 0.45, {
        attack: 0.05,
        hold: 0.3,
        q: 0.9,
        flutter: { rate: 20, depth: 0.5 },
      }),
      tone("sawtooth", 90, 130, 0.55, 0.3, {
        attack: 0.06,
        hold: 0.35,
        filter: { type: "lowpass", from: 700, to: 1400 },
      }),
      noise("highpass", 5000, 3500, 0.4, 0.12, {
        at: 0.12,
        flutter: { rate: 40, depth: 0.8 },
      }),
    ],
  },
  // Ultimate: the launcher loads, three big "pomf"s, whistles and a roar.
  "chestnut-storm": {
    gain: 2.79,
    layers: [
      noise("lowpass", 600, 2200, 0.28, 0.2, { attack: 0.1 }),
      thump(320, 60, 0.26, 0.22, 0.3),
      thump(300, 55, 0.4, 0.22, 0.3),
      thump(280, 50, 0.54, 0.26, 0.3),
      tone("sine", 1800, 900, 0.6, 0.18, {
        at: 0.3,
        wobble: { rate: 9, depth: 0.01 },
      }),
      noise("bandpass", 1600, 700, 0.8, 0.4, {
        at: 0.28,
        flutter: { rate: 23, depth: 0.6 },
      }),
      tone("sawtooth", 110, 60, 0.9, 0.2, {
        at: 0.28,
        filter: { type: "lowpass", from: 900, to: 300 },
      }),
    ],
  },

  // ── Glacelle: sea angel, ice. Glassy, crystalline, a cold breath. ──
  // A crystal "tink".
  "rime-shard": {
    gain: 1.57,
    layers: [
      ...glass(2490, 0, 0.12, 0.3),
      crack(0, 0.03, 0.2, 7000),
      noise("highpass", 6000, 8000, 0.1, 0.08),
    ],
  },
  // Ice cracks and creaks underfoot, a glassy slide down.
  "black-ice": {
    gain: 2.5,
    layers: [
      crack(0, 0.05, 0.35, 5000),
      tone("triangle", 1900, 650, 0.38, 0.25, { attack: 0.01 }),
      noise("bandpass", 900, 600, 0.45, 0.45, {
        q: 2.5,
        flutter: { rate: 28, depth: 0.8 },
      }),
      ...glass(1320, 0.05, 0.3, 0.12),
    ],
  },
  // A shimmer grows, then freezes with a crack and the motif.
  "frost-bloom": {
    gain: 2.51,
    layers: [
      tone("sine", 1200, 2600, 0.4, 0.3, {
        attack: 0.08,
        flutter: { rate: 18, depth: 0.6 },
      }),
      noise("highpass", 5000, 9000, 0.42, 0.2, {
        attack: 0.1,
        flutter: { rate: 24, depth: 0.7 },
      }),
      crack(0.38, 0.06, 0.25, 4500),
      ...glass(ICE[0], 0.38, 0.4, 0.14),
      ...glass(ICE[1], 0.46, 0.45, 0.12),
    ],
  },
  // A long, cold breath with a faint whistle in it.
  "frost-breath": {
    gain: 1.99,
    layers: [
      noise("bandpass", 2500, 5500, 0.45, 0.45, {
        attack: 0.03,
        hold: 0.4,
        q: 1.2,
        flutter: { rate: 11, depth: 0.3 },
      }),
      noise("highpass", 7000, 9000, 0.4, 0.12, { attack: 0.05, hold: 0.3 }),
      tone("sine", 1500, 1350, 0.4, 0.07, {
        attack: 0.05,
        hold: 0.4,
        wobble: { rate: 6, depth: 0.02 },
      }),
      ping(2960, 0, 0.12, 0.08),
    ],
  },
  // Ultimate: the first gust freezes (crack), the blizzard howls, the motif rings.
  whiteout: {
    gain: 2.44,
    layers: [
      crack(0.05, 0.08, 0.35, 4000),
      thump(240, 50, 0.05, 0.6, 0.15),
      noise("bandpass", 600, 2000, 1.3, 0.8, {
        attack: 0.2,
        hold: 0.3,
        q: 1.2,
        flutter: { rate: 7, depth: 0.4 },
      }),
      tone("sine", 700, 980, 1.2, 0.15, {
        attack: 0.25,
        hold: 0.3,
        wobble: { rate: 5, depth: 0.04 },
      }),
      ...glass(ICE[0], 0.1, 0.5, 0.18),
      ...glass(ICE[1], 0.2, 0.6, 0.16),
    ],
  },
};

/** The drafted champions, in the order the clips and the page play them. */
export const DRAFTED = ["voltkit", "pyranda", "glacelle"] as const;
