/**
 * Prism Promenade's sounds, from chapter 5's sound notes
 * (docs/story/chapter-5.md on claude/story-design). Any comic may play them.
 * The breeze is the Vale's (vale.ts); the creaks, the pond's water, its drip
 * and the soft pop are the Shallows' (`creak`, `lap`, `drip`, `blip`); the
 * fountain is the Plaza's; the hidden hum and the Keeper's SOL are
 * everyone's (notes.ts).
 */
import type { ToneLayer } from "../../../sfx";
import type { CueSpec } from "./cue";
import { recipe, ring, rush } from "./recipe-parts";

/** One rub of a cloth on crystal: a thin squeak. */
const rub = (at: number, hz: number, level: number): ToneLayer => ({
  tone: "triangle",
  at,
  from: hz,
  to: hz * 1.4,
  length: 0.12,
  level,
});
/** One beat of a wing. */
const beat = (at: number, length: number, level: number) =>
  rush(length, 500, 900, level, { at });
/** A voice's open note. */
const voice = (at: number, from: number, to: number, length: number) => ({
  tone: "triangle" as const,
  at,
  from,
  to,
  length,
  attack: length * 0.3,
  level: 0.16,
});

export const PROMENADE_CUES = {
  // Prismell's light, turned all the way up; `cutAfter` for where it stops.
  shimmer: {
    recording: "story-shimmer",
    recipe: recipe(
      -12,
      ...[3136, 3951, 4186, 4699].map((hz, i) => ({
        ...ring(i * 0.28, hz, 0.06, 0.75),
        attack: 0.35,
      })),
    ),
  },
  // Three residents, three pictures.
  shutters: {
    recording: "story-shutters",
    recipe: recipe(
      2,
      ...[0, 0.34, 0.62].map((at) =>
        rush(0.06, 2600, 3400, 0.2, { at, attack: 0.003 }),
      ),
    ),
  },
  // Two friends going home, further off each step.
  stepsAway: {
    recording: "story-steps-away",
    recipe: recipe(
      3,
      ...[0, 1, 2, 3, 4].map((i) =>
        rush(0.08, 700 - i * 60, 500, 0.2 - i * 0.035, {
          at: i * 0.36,
          attack: 0.004,
        }),
      ),
    ),
  },
  // Something small against the glass.
  glassTink: {
    recording: "story-glass-tink",
    recipe: recipe(-10, ring(0, 3500, 0.14, 0.14)),
  },
  // Lumoth's wings.
  flutter: {
    recording: "story-flutter",
    recipe: recipe(
      2,
      ...[0.75, 1, 0.9, 1, 0.8, 0.6, 0.4].map((g, i) =>
        beat(i * 0.115, 0.13, g * 0.18),
      ),
    ),
  },
  // Halcyra lands.
  flap: {
    recording: "story-flap",
    recipe: recipe(-1, beat(0, 0.3, 0.24), beat(0.36, 0.26, 0.16)),
  },
  // The lily pond's frog.
  frog: {
    recording: "story-frog",
    recipe: recipe(
      -2,
      ...[0, 0.85].map((at): ToneLayer => ({
        tone: "sawtooth",
        at,
        from: 210,
        to: 190,
        length: 0.5,
        attack: 0.05,
        level: 0.14,
        wobble: { rate: 22, depth: 0.12 },
        filter: { type: "bandpass", from: 1000, to: 1000, q: 2 },
      })),
    ),
  },
  // Somebody content, under the willow.
  sigh: {
    recording: "story-sigh",
    recipe: recipe(-20, voice(0, 420, 260, 0.8), rush(1, 1400, 800, 0.08)),
  },
  // A rainbow turns.
  glassChime: {
    recording: "story-glass-chime",
    recipe: recipe(
      -12,
      ring(0, 1700, 0.12, 0.4),
      ring(0.16, 2140, 0.12, 0.4),
      ring(0.34, 2550, 0.14, 0.5),
    ),
  },
  // Everyone on the boulevard sees Halcyra at once.
  crowdGasp: {
    recording: "story-crowd-gasp",
    recipe: recipe(
      -14,
      rush(0.3, 1300, 2200, 0.2, { attack: 0.12 }),
      voice(0.26, 340, 300, 1.2),
      voice(0.3, 430, 390, 1.2),
    ),
  },
  // The court cools down.
  sizzle: {
    recording: "story-sizzle",
    recipe: recipe(-10, rush(1.3, 5200, 3600, 0.16, { attack: 0.03 })),
  },
  // A cloth on crystal, once there and back; `cutAfter` for where it stops.
  squeak: {
    recording: "story-squeak",
    recipe: recipe(-6, rub(0.04, 1500, 0.12), rub(0.24, 1300, 0.1)),
  },
  // Two cloths, out of time, then in time.
  polish: {
    recording: "story-polish",
    recipe: recipe(
      -7,
      ...[0, 0.45, 0.88, 1.24].map((at) => rub(at, 1500, 0.1)),
      ...[0.22, 0.6, 0.88, 1.24].map((at) => rub(at, 1780, 0.08)),
    ),
  },
  // Somebody sits down in Prismell's light, and says it's nice.
  shellHum: {
    recording: "story-shell-hum",
    recipe: recipe(-13, voice(0, 350, 350, 0.35), voice(0.28, 440, 450, 0.28)),
  },
  // Prismell rises, light and all.
  glassRise: {
    recording: "story-glass-rise",
    recipe: recipe(
      -10,
      ...[1720, 2170, 2580, 3440].map((hz, i) =>
        ring(i * 0.17, hz, 0.1 + i * 0.02, 0.7),
      ),
    ),
  },
  // The light goes down: a long breath out.
  breathOut: {
    recording: "story-breath-out",
    recipe: recipe(-4, rush(1.6, 1500, 700, 0.16, { attack: 0.4 })),
  },
  // The shell turns on the marble.
  shellScrape: {
    recording: "story-shell-scrape",
    recipe: recipe(
      -2,
      rush(0.75, 900, 700, 0.18, { flutter: { rate: 17, depth: 0.4 } }),
    ),
  },
  // In the dark, something small backs off.
  scuffle: {
    recording: "story-scuffle",
    recipe: recipe(
      -5,
      ...[0, 1, 2, 3].map((i) =>
        rush(0.14, 1600 - i * 250, 1100, 0.18 - i * 0.035, {
          at: i * 0.17,
          attack: 0.03,
        }),
      ),
    ),
  },
} satisfies Record<string, CueSpec>;
