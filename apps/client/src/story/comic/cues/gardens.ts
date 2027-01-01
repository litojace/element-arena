/**
 * Inkwell Gardens' sounds, from chapter 3's sound notes
 * (docs/story/chapter-3.md on claude/story-design). Any comic may play them.
 * Its breeze is the Vale's (vale.ts); the drips are the Shallows'
 * (shallows.ts); the teacup, and the yawn and the snore that roll in from
 * the north, are the Heights' (heights.ts); the hidden hum and the Keeper's
 * MI are everyone's (notes.ts).
 */
import type { ToneLayer } from "../../../sfx";
import type { CueSpec } from "./cue";
import { bubble, recipe, rush } from "./recipe-parts";

/** A small voice's note: it bends from one pitch to another. */
const voice = (
  at: number,
  from: number,
  to: number,
  length: number,
  level: number,
): ToneLayer => ({
  tone: "triangle",
  at,
  from,
  to,
  length,
  attack: 0.03,
  level,
});

export const GARDENS_CUES = {
  // Tidefin's oars: two slow strokes.
  oars: {
    recording: "story-oars",
    recipe: recipe(
      0,
      rush(0.55, 700, 1500, 0.12),
      rush(0.65, 600, 1300, 0.12, { at: 0.9 }),
    ),
  },
  // A copy of Inkpurr, giggling; `semitones` for another copy's voice.
  copyGiggle: {
    recording: "story-copy-giggle",
    recipe: recipe(
      -5,
      ...[0, 0.2, 0.42, 0.65, 0.9].map((at, i) =>
        voice(at, 760 - i * 40, 640 - i * 40, 0.13, 0.16 - i * 0.015),
      ),
    ),
  },
  // It blows a lantern out.
  puff: {
    recording: "story-puff",
    recipe: recipe(2, rush(0.35, 1000, 600, 0.2, { attack: 0.02 })),
  },
  // Duskveil sweeps up out of the hedge.
  whoosh: {
    recording: "story-whoosh",
    recipe: recipe(1, rush(0.9, 600, 1800, 0.2)),
  },
  // Its "boo", small and hopeful.
  boo: {
    recording: "story-boo",
    recipe: recipe(-13, voice(0, 290, 360, 0.55, 0.3)),
  },
  // A crow in the dark, far off: two calls, and no more.
  farCrow: {
    recording: "story-far-crow",
    recipe: recipe(
      -6,
      ...[0, 0.95].map((at, i) => voice(at, 720, 560, 0.4, 0.2 - i * 0.05)),
    ),
  },
  // A lantern swinging on its handle.
  lanternCreak: {
    recording: "story-lantern-creak",
    recipe: recipe(
      5,
      ...[0, 0.62].map((at) =>
        rush(0.36, 1500, 1900, 0.14, {
          at,
          flutter: { rate: 26, depth: 0.8 },
        }),
      ),
    ),
  },
  // Ash knocks on a leaf that was a door: tok, tok.
  knockLeaves: {
    recording: "story-knock-leaves",
    recipe: recipe(
      -6,
      ...[0, 0.24].flatMap((at) => [
        bubble(at, 520, 0.2, 0.07),
        rush(0.2, 3000, 4200, 0.05, { at }),
      ]),
    ),
  },
  // Shadopus peels off the wall: wet, and a pop.
  wetPop: {
    recording: "story-wet-pop",
    recipe: recipe(
      -8,
      rush(0.2, 1300, 800, 0.1, { attack: 0.01 }),
      bubble(0.2, 520, 0.3, 0.08),
    ),
  },
  // The lamplighter swallows.
  swallow: {
    recording: "story-swallow",
    recipe: recipe(-10, bubble(0.04, 380, 0.2, 0.08), bubble(0.24, 700, 0.08)),
  },
  // The teahouse's kettle, simmering under its lid.
  kettle: {
    recording: "story-kettle",
    recipe: recipe(
      2,
      rush(1.5, 700, 760, 0.1, { flutter: { rate: 13, depth: 0.5 } }),
    ),
  },
  // All of Inkpurr, purring.
  purrs: {
    recording: "story-purrs",
    recipe: recipe(
      2,
      rush(1.5, 380, 460, 0.3, { flutter: { rate: 24, depth: 0.8 } }),
    ),
  },
  // "Aww", from every copy at once.
  aww: {
    recording: "story-aww",
    recipe: recipe(
      -8,
      voice(0, 540, 330, 1, 0.14),
      voice(0.06, 620, 370, 0.9, 0.11),
      voice(0.13, 490, 290, 1, 0.12),
    ),
  },
  // A small breath out.
  breath: {
    recording: "story-breath",
    recipe: recipe(1, rush(0.45, 1400, 800, 0.12, { attack: 0.06 })),
  },
  // The one flame left, up close.
  flame: {
    recording: "story-flame",
    recipe: recipe(
      2.4,
      rush(1.5, 500, 650, 0.08, { flutter: { rate: 7, depth: 0.7 } }),
    ),
  },
  // Three copies, gone.
  pops: {
    recording: "story-pops",
    recipe: recipe(
      -6,
      bubble(0, 640, 0.24),
      bubble(0.26, 780, 0.22),
      bubble(0.5, 930, 0.2),
    ),
  },
  // One lantern catching: a panel plays it once for each.
  lanternCatch: {
    recording: "story-lantern-catch",
    recipe: recipe(3, rush(0.42, 380, 760, 0.3, { attack: 0.09 })),
    vary: true,
  },
  // In the dark, something small meets something hard.
  tinyBump: {
    recording: "story-tiny-bump",
    recipe: recipe(-12, bubble(0, 330, 0.26, 0.09)),
  },
} satisfies Record<string, CueSpec>;
