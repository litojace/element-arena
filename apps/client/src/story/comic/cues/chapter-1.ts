/**
 * The sounds of chapter 1's later panels, from its script's sound notes
 * (docs/story/03-chapter-1.md on claude/story-design). Any comic may play
 * them. The recipes stand in where a recording can't be had. Their gains
 * set each sound's loudness beside the opening's, through a phone's range
 * (scripts/sounds/measure.spec.ts): the bonk about as loud as the KRUMP,
 * the pillar's note and the snort just under it, water, stones and crystals
 * well under the words' pops.
 */
import { fromDb } from "../../../sfx-recipes";
import type { NoiseLayer, ToneLayer } from "../../../sfx";
import type { CueSpec } from "./cue";

/** A ringing note: a struck bell's partial, dying away. */
const ring = (
  hz: number,
  length: number,
  level: number,
  at = 0,
): ToneLayer => ({
  tone: "sine",
  from: hz,
  to: hz,
  at,
  length,
  attack: 0.004,
  level,
});

/** Air or grit: noise through a band, from one pitch to another. */
const grit = (
  from: number,
  to: number,
  length: number,
  level: number,
  rest: Partial<NoiseLayer> = {},
): NoiseLayer => ({
  noise: true,
  length,
  attack: 0.02,
  level,
  filter: { type: "bandpass", from, to, q: 0.9 },
  ...rest,
});

export const CHAPTER_1_CUES = {
  // "A distant rumble": the mountain, a long way off.
  rumble: {
    recording: "story-rumble",
    recipe: {
      gain: fromDb(-1),
      layers: [
        grit(420, 260, 1.6, 0.3, {
          attack: 0.5,
          hold: 0.2,
          flutter: { rate: 7, depth: 0.4 },
        }),
      ],
    },
  },
  // "One soft hum, perfectly in tune": the Vale's note with nothing bent.
  humTrue: {
    recording: "story-hum-true",
    recipe: {
      gain: fromDb(-11),
      layers: [
        {
          tone: "triangle",
          from: 330,
          to: 330,
          length: 1.5,
          attack: 0.4,
          hold: 0.3,
          level: 0.12,
        },
      ],
    },
  },
  // "A whistle toot": two, short and longer.
  whistle: {
    recording: "story-whistle",
    recipe: {
      gain: fromDb(-10),
      layers: [
        { ...ring(2780, 0.11, 0.1), hold: 0.6 },
        {
          ...ring(2780, 0.3, 0.1, 0.17),
          hold: 0.7,
          flutter: { rate: 27, depth: 0.5 },
        },
      ],
    },
  },
  // "Crystals chiming, faintly": three small notes.
  crystalChime: {
    recording: "story-crystal-chime",
    recipe: {
      gain: fromDb(-8.5),
      layers: [
        ring(1430, 1, 0.08),
        ring(1900, 1, 0.06, 0.22),
        ring(1690, 1, 0.05, 0.55),
      ],
    },
  },
  // "A heavy snort": two puffs.
  snort: {
    recording: "story-snort",
    recipe: {
      gain: fromDb(4),
      layers: [
        grit(900, 420, 0.7, 0.4, { flutter: { rate: 30, depth: 0.5 } }),
        grit(800, 380, 0.6, 0.3, {
          at: 0.84,
          flutter: { rate: 28, depth: 0.5 },
        }),
      ],
    },
  },
  // "Stone settling": a long, low slide of grit.
  settle: {
    recording: "story-settle",
    recipe: {
      gain: fromDb(-0.5),
      layers: [
        grit(1100, 500, 1.5, 0.2, { flutter: { rate: 11, depth: 0.7 } }),
      ],
    },
  },
  // "Pebbles trickling."
  pebbles: {
    recording: "story-pebbles",
    recipe: {
      gain: fromDb(3.5),
      layers: [0, 0.18, 0.44, 0.72, 1.02, 1.4].map((at, i) =>
        grit(2800, 1700, 0.06, 0.18 - i * 0.02, { at, attack: 0.003 }),
      ),
    },
  },
  // "Bonk": stone on stone.
  bonk: {
    recording: "story-bonk",
    recipe: {
      gain: fromDb(-12),
      layers: [
        { tone: "sine", from: 420, to: 130, length: 0.22, level: 0.5 },
        grit(1500, 600, 0.12, 0.4, { attack: 0.003 }),
      ],
    },
  },
  // "One clean, bell-like note": the pillar's DO, a C.
  do: {
    recording: "story-do",
    recipe: {
      gain: fromDb(-10.5),
      layers: [
        ring(261.6, 1.6, 0.2),
        ring(523.3, 1.5, 0.14),
        ring(1318.5, 0.9, 0.05),
      ],
    },
  },
  // "Water lapping."
  water: {
    recording: "story-water",
    recipe: {
      gain: fromDb(-1),
      layers: [
        grit(700, 1100, 0.8, 0.2, { attack: 0.35 }),
        grit(1000, 600, 0.8, 0.16, { at: 0.7, attack: 0.3 }),
      ],
    },
  },
  // "A bubble wobble."
  bubble: {
    recording: "story-bubble",
    recipe: {
      gain: fromDb(-10.5),
      layers: [0, 0.16, 0.34].map((at) => ({
        tone: "sine" as const,
        from: 420,
        to: 980,
        at,
        length: 0.15,
        attack: 0.02,
        level: 0.2,
      })),
    },
  },
} satisfies Record<string, CueSpec>;
