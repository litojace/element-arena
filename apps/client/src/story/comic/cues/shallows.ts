/**
 * Pearlwater Shallows' sounds, from chapter 2's sound notes
 * (docs/story/chapter-2.md on claude/story-design). Any comic may play them.
 * The snore, the breeze and the hum are the Vale's (vale.ts).
 */
import type { CueSpec } from "./cue";
import { bubble, recipe, ring, rush } from "./recipe-parts";

export const SHALLOWS_CUES = {
  // Small waves against the boardwalk's legs.
  lap: {
    recording: "story-lap",
    recipe: recipe(0, rush(1.5, 900, 600, 0.1)),
  },
  // One long wave, rushing in.
  wave: {
    recording: "story-wave",
    recipe: recipe(-1, rush(1.6, 700, 1600, 0.24)),
  },
  // The last of the water finding its way out.
  trickle: {
    recording: "story-trickle",
    recipe: recipe(
      -1,
      rush(1.5, 1500, 1100, 0.09, { flutter: { rate: 9, depth: 0.5 } }),
    ),
  },
  // One drop off a roof boat.
  drip: {
    recording: "story-drip",
    recipe: recipe(-5, bubble(0, 1300, 0.14), bubble(0.09, 1450, 0.03)),
  },
  // A champion in or out of the water.
  splash: {
    recording: "story-splash",
    recipe: recipe(
      -5,
      rush(0.6, 900, 2200, 0.32, { attack: 0.02 }),
      bubble(0.08, 260, 0.2, 0.16),
    ),
  },
  // A Keeper out of it, with the whole court's water.
  greatSplash: {
    recording: "story-great-splash",
    recipe: recipe(
      1,
      rush(1.5, 600, 1500, 0.4, { attack: 0.03 }),
      bubble(0, 90, 0.3, 0.4),
    ),
  },
  // A dry boat's planks.
  creak: {
    recording: "story-creak",
    recipe: recipe(6, {
      tone: "sawtooth",
      from: 210,
      to: 330,
      length: 0.9,
      attack: 0.2,
      level: 0.08,
      filter: { type: "bandpass", from: 1100, to: 1500, q: 2 },
      flutter: { rate: 14, depth: 0.9 },
    }),
  },
  // A little bubble bursting.
  blip: {
    recording: "story-blip",
    recipe: recipe(-4, bubble(0, 950, 0.2, 0.06)),
    vary: true,
  },
  // A bubble rolling about in the water.
  wobble: {
    recording: "story-wobble",
    recipe: recipe(
      -13,
      bubble(0, 330, 0.14, 0.16),
      bubble(0.14, 420, 0.16, 0.2),
    ),
  },
  // One long bubble, thinking it over.
  longBubble: {
    recording: "story-long-bubble",
    recipe: recipe(
      -16,
      bubble(0, 420, 0.14, 0.2),
      bubble(0.24, 300, 0.2, 0.6),
      bubble(1.02, 560, 0.1, 0.12),
    ),
  },
  // The royal bubble over the idol: a cork's pop, far and grand.
  corkPop: {
    recording: "story-cork-pop",
    recipe: recipe(
      -14,
      bubble(0, 480, 0.4, 0.12),
      rush(0.6, 2400, 1600, 0.05, { at: 0.08, attack: 0.02 }),
    ),
  },
  // A bottle's cork, drawn.
  cork: {
    recording: "story-cork",
    recipe: recipe(-10, bubble(0, 620, 0.26, 0.09)),
  },
  // A wave freezing where it stands.
  iceCrack: {
    recording: "story-ice-crack",
    recipe: recipe(
      0,
      rush(0.12, 3800, 2400, 0.4, { attack: 0.003 }),
      rush(0.1, 4200, 3000, 0.26, { at: 0.16, attack: 0.003 }),
      rush(0.5, 5200, 3600, 0.08, { at: 0.22, attack: 0.02 }),
    ),
  },
  // Glacelle's chime, faint.
  chime: {
    recording: "story-chime",
    recipe: recipe(-7, ring(0, 2093, 0.07, 0.6), ring(0.12, 2793, 0.05, 0.6)),
  },
  // The harbor office's tea bell, twice.
  teaBell: {
    recording: "story-tea-bell",
    recipe: recipe(
      -10,
      ring(0, 1180, 0.16, 0.9),
      ring(0, 2950, 0.05, 0.4),
      ring(0.42, 1180, 0.11, 0.9),
    ),
  },
} satisfies Record<string, CueSpec>;
