/**
 * Dozy Heights' sounds, from chapter 4's sound notes
 * (docs/story/chapter-4.md on claude/story-design). Any comic may play them.
 * The wind and a far snore are the Vale's (vale.ts); the creaks, the star's
 * chime, a dream's wobble and its pop are the Shallows' (shallows.ts); the
 * hidden hum and the Keeper's FA are everyone's (notes.ts).
 */
import type { ToneLayer } from "../../../sfx";
import type { CueSpec } from "./cue";
import { bubble, recipe, ring, rush } from "./recipe-parts";

/** A knock on wood: a short low tone that drops, and its tap. */
const knock = (hz: number, length = 0.14) => [
  bubble(0, hz, 0.3, length),
  rush(0.05, hz * 4, hz * 3, 0.12, { attack: 0.003 }),
];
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
  attack: 0.02,
  level,
});

export const HEIGHTS_CUES = {
  // Snoozaku asleep: an enormous snore, slowly in, and out in a whistle.
  greatSnore: {
    recording: "story-great-snore",
    recipe: recipe(
      0,
      rush(1, 420, 620, 0.3, { flutter: { rate: 15, depth: 0.7 } }),
      voice(1, 1000, 760, 0.6, 0.08),
    ),
  },
  // It wakes: one long yawn.
  yawn: {
    recording: "story-yawn",
    recipe: recipe(
      -8,
      rush(1.6, 1500, 700, 0.18),
      voice(0.1, 420, 190, 1.4, 0.1),
    ),
  },
  // The same close by, shorter: no longer than its mouth is open.
  yawnNear: {
    recording: "story-yawn-near",
    recipe: recipe(
      -8,
      rush(1, 1500, 700, 0.18),
      voice(0.1, 420, 190, 0.9, 0.1),
    ),
  },
  // A pleased smack of the lips, twice.
  smack: {
    recording: "story-smack",
    recipe: recipe(
      0,
      rush(0.06, 2600, 1200, 0.2, { attack: 0.004 }),
      rush(0.06, 2800, 1300, 0.14, { at: 0.3, attack: 0.004 }),
    ),
  },
  // Soft chewing; `cutAfter` for where it stops.
  chew: {
    recording: "story-chew",
    recipe: recipe(
      -3,
      ...[0, 0.42, 0.84].map((at) =>
        rush(0.2, 700, 1300, 0.16, { at, attack: 0.04 }),
      ),
    ),
  },
  // Astrabun lands on you: a spring.
  boing: {
    recording: "story-boing",
    recipe: recipe(-10, {
      tone: "triangle",
      from: 210,
      to: 170,
      length: 1.1,
      attack: 0.004,
      level: 0.3,
      wobble: { rate: 8, depth: 0.25 },
    }),
  },
  // It hops off: gone before you hear it.
  hop: {
    recording: "story-hop",
    recipe: recipe(0, rush(0.18, 700, 2200, 0.2, { attack: 0.02 })),
  },
  // Its laugh.
  giggle: {
    recording: "story-giggle",
    recipe: recipe(
      -9,
      ...[0, 0.16, 0.32, 0.5, 0.7].map((at, i) =>
        voice(at, 900 - i * 50, 760 - i * 50, 0.12, 0.2 - i * 0.02),
      ),
    ),
  },
  // A sheep cloud, mostly asleep.
  bleat: {
    recording: "story-bleat",
    recipe: recipe(-8, {
      tone: "sawtooth",
      from: 480,
      to: 430,
      length: 0.9,
      attack: 0.15,
      hold: 0.4,
      level: 0.12,
      wobble: { rate: 9, depth: 0.05 },
      filter: { type: "bandpass", from: 1600, to: 1200, q: 0.8 },
    }),
  },
  // The mallet in the mortar.
  pound: { recording: "story-pound", recipe: recipe(-2, ...knock(170)) },
  // Dew's hand bell, rung at last.
  handBell: {
    recording: "story-hand-bell",
    recipe: recipe(
      -14,
      ring(0, 840, 0.2, 0.6),
      ring(0, 2100, 0.06, 0.3),
      ring(0.19, 840, 0.16, 0.7),
    ),
  },
  // The airship bumps the balcony.
  bump: { recording: "story-bump", recipe: recipe(9, ...knock(110, 0.3)) },
  // Wombolder's nose, at work.
  sniff: {
    recording: "story-sniff",
    recipe: recipe(
      -3,
      ...[0, 0.24, 0.48].map((at) =>
        rush(0.18, 1200, 2000, 0.18, { at, attack: 0.05 }),
      ),
    ),
  },
  // A cup of tea, set down.
  cup: {
    recording: "story-cup",
    recipe: recipe(-11, ring(0, 1500, 0.1, 0.12), ring(0.12, 1300, 0.12, 0.2)),
  },
  // Voices, too muffled to be words: heard from inside something.
  muffled: {
    recording: "story-muffled",
    recipe: recipe(
      2,
      rush(1.6, 340, 300, 0.2, { flutter: { rate: 4, depth: 0.6 } }),
    ),
  },
  // A breath, drawn in and held.
  gasp: {
    recording: "story-gasp",
    recipe: recipe(-5, rush(0.28, 1300, 2200, 0.16, { attack: 0.1 })),
  },
} satisfies Record<string, CueSpec>;
