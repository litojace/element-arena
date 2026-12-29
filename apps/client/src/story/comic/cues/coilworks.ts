/**
 * Coilworks' sounds, from chapter 7's sound notes
 * (docs/story/chapter-7.md on claude/story-design). Any comic may play them.
 * The bubbles' soft pops are the screen's (screen.ts); far voices are the
 * Heights' `muffled`, a small spring its `boing`; the wind is the Vale's `breeze`;
 * the hidden hum and the Keepers' TI are everyone's (notes.ts).
 */
import type { ToneLayer } from "../../../sfx";
import type { CueSpec } from "./cue";
import { recipe, ring, rush } from "./recipe-parts";

/** A spark: a scrap of high noise, gone at once. */
const spark = (at: number, level: number, length = 0.04) =>
  rush(length, 5200, 3800, level, { at, attack: 0.003 });
/** A low blow with a body: a drum, a lever, far thunder's first knock. */
const thump = (
  at: number,
  hz: number,
  level: number,
  length = 0.18,
): ToneLayer => ({
  tone: "sine",
  at,
  from: hz,
  to: hz * 0.6,
  length,
  attack: 0.004,
  level,
});
/** A held sound that swells in and dies away: a hum, a voice. */
const hold = (
  tone: OscillatorType,
  from: number,
  to: number,
  length: number,
  level: number,
  at = 0,
): ToneLayer => ({
  tone,
  at,
  from,
  to,
  length,
  attack: length * 0.15,
  hold: 0.5,
  level,
});

/** Amp's chord: three strings, one after the other. */
const CHORD = [
  ring(0, 247, 0.2, 1.4),
  ring(0.02, 330, 0.16, 1.3),
  ring(0.04, 494, 0.14, 1.1),
];

export const COILWORKS_CUES = {
  // Fizz's thunder: one sharp clap, near.
  thunder: {
    recording: "story-thunder",
    recipe: recipe(
      0,
      rush(0.25, 2600, 700, 0.3, { attack: 0.004 }),
      rush(1.5, 700, 260, 0.2, { at: 0.08, attack: 0.03 }),
      thump(0, 110, 0.3, 0.5),
    ),
  },
  // Crackle's: a low roll, behind it.
  grumble: {
    recording: "story-grumble",
    recipe: recipe(
      0,
      rush(1.6, 520, 240, 0.3, { flutter: { rate: 6, depth: 0.6 } }),
      thump(0.2, 90, 0.25, 0.9),
    ),
  },
  // Current in a wire, and in the transformer.
  current: {
    recording: "story-current",
    recipe: recipe(
      -16,
      hold("sawtooth", 100, 100, 1.6, 0.12),
      hold("triangle", 400, 400, 1.6, 0.1),
    ),
  },
  // A sock's tiny tk!
  static: {
    recording: "story-static",
    recipe: recipe(-5, spark(0, 0.3)),
    vary: true,
  },
  // Iron meets iron, and stays.
  clang: {
    recording: "story-clang",
    recipe: recipe(
      -13,
      rush(0.05, 3200, 2000, 0.25, { attack: 0.003 }),
      ring(0, 418, 0.24, 1.2),
      ring(0, 1160, 0.12, 0.6),
    ),
  },
  // The current that holds them.
  buzz: {
    recording: "story-buzz",
    recipe: recipe(
      -8,
      rush(1.1, 4600, 4200, 0.24, {
        attack: 0.03,
        flutter: { rate: 25, depth: 0.6 },
      }),
      hold("sawtooth", 120, 120, 1.1, 0.08),
    ),
  },
  // The whole town goes dark.
  powerDown: {
    recording: "story-power-down",
    recipe: recipe(
      -8,
      hold("sawtooth", 420, 60, 1.6, 0.16),
      rush(1.4, 2400, 300, 0.14, { attack: 0.1 }),
    ),
  },
  // The tram: ding-ding.
  tramBell: {
    recording: "story-tram-bell",
    recipe: recipe(
      -13,
      ring(0, 1070, 0.24, 0.5),
      ring(0.26, 1070, 0.22, 0.9),
      ring(0, 2700, 0.08, 0.2),
      ring(0.26, 2700, 0.08, 0.2),
    ),
  },
  // The ribbon fraying: sparks closer and closer, and one that parts.
  fray: {
    recording: "story-fray",
    recipe: recipe(
      -7,
      spark(0, 0.1),
      spark(0.34, 0.12),
      spark(0.58, 0.1),
      spark(0.76, 0.14),
      spark(0.9, 0.14),
      spark(1, 0.18),
      spark(1.17, 0.34, 0.2),
    ),
  },
  // Switch three's lever, thrown home.
  lever: {
    recording: "story-lever",
    recipe: recipe(
      -7,
      rush(0.06, 2200, 1500, 0.2, { attack: 0.003 }),
      rush(0.1, 1400, 700, 0.24, { at: 0.2, attack: 0.003 }),
      thump(0.2, 240, 0.3),
    ),
  },
  // A flight of the stair's lamps, switched on.
  breaker: {
    recording: "story-breaker",
    recipe: recipe(
      -12,
      rush(0.05, 2600, 1700, 0.24, { attack: 0.003 }),
      thump(0.01, 300, 0.2, 0.1),
    ),
  },
  // The surge: a line of light along the ground, swelling.
  surge: {
    recording: "story-surge",
    recipe: recipe(
      -12,
      hold("sawtooth", 90, 180, 1.5, 0.14),
      rush(1.5, 900, 1800, 0.1, { attack: 0.8 }),
    ),
  },
  // The tram's pole on its wire: a snap, and its power comes up.
  onTheWire: {
    recording: "story-on-the-wire",
    recipe: recipe(-4, spark(0, 0.24, 0.1), {
      ...hold("sawtooth", 80, 420, 1.2, 0.14),
      at: 0.12,
    }),
  },
  // SPROING: Voltkit flies off the tail, off a real door's spring.
  sproing: {
    recording: "story-sproing",
    recipe: recipe(-10, {
      tone: "triangle",
      from: 260,
      to: 190,
      length: 1.3,
      attack: 0.003,
      level: 0.3,
      wobble: { rate: 14, depth: 0.3 },
    }),
  },
  // A ball of lightning, thrown: a swish with sparks in it.
  sparkThrow: {
    recording: "story-spark-throw",
    recipe: recipe(
      -2,
      rush(0.35, 700, 2200, 0.24),
      spark(0.08, 0.06),
      spark(0.18, 0.08),
    ),
  },
  // And caught: a soft bump, and one spark.
  sparkCatch: {
    recording: "story-spark-catch",
    recipe: recipe(-14, thump(0, 320, 0.3, 0.2), spark(0.02, 0.1)),
  },
  // A long tail reeled in over a roof.
  tailSlide: {
    recording: "story-tail-slide",
    recipe: recipe(
      -7,
      rush(0.45, 600, 900, 0.24),
      rush(0.4, 650, 950, 0.3, { at: 0.62 }),
      rush(0.4, 560, 820, 0.2, { at: 1.18 }),
    ),
  },
  // Rain on the town.
  rain: {
    recording: "story-rain",
    recipe: recipe(-14, rush(1.6, 3200, 3000, 0.24, { attack: 0.5 })),
  },
  // The rain stopping.
  rainEnds: {
    recording: "story-rain-ends",
    recipe: recipe(-13, rush(1.6, 3000, 1600, 0.24, { attack: 0.05 })),
  },
  // Amp's chord, one strum; the stage gives it back, late and quieter.
  strum: {
    recording: "story-strum",
    recipe: recipe(-16, ...CHORD),
  },
  // The whole band on that chord, on one beat.
  bandChord: {
    recording: "story-band-chord",
    recipe: recipe(
      -15,
      ...CHORD,
      thump(0, 130, 0.3),
      rush(0.12, 1800, 1400, 0.1, { attack: 0.003 }),
    ),
  },
  // The band: one bar a little apart, one in time.
  band: {
    recording: "story-band",
    recipe: recipe(
      -11,
      thump(0, 130, 0.3),
      ring(0.13, 330, 0.18, 0.4),
      rush(0.12, 1800, 1400, 0.16, { at: 0.42, attack: 0.003 }),
      thump(0.8, 130, 0.3),
      ring(0.8, 330, 0.18, 0.4),
      rush(0.12, 1800, 1400, 0.16, { at: 1.2, attack: 0.003 }),
    ),
  },
  // One note, from two throats, together: the chapter's moment.
  twoThroats: {
    recording: "story-two-throats",
    clear: 2800,
    recipe: recipe(
      -5,
      ring(0, 987.77, 0.2, 1.6),
      hold("triangle", 493.88, 493.88, 1.6, 0.14),
      hold("triangle", 493.88, 496, 1.6, 0.12),
    ),
  },
  // The answer: a very small voice tries the next note, as loud as it can.
  answer: {
    recording: "story-answer",
    clear: 2200,
    recipe: recipe(
      -12,
      hold("triangle", 440, 508, 0.6, 0.18),
      hold("triangle", 574, 512, 0.1, 0.1, 0.6),
      hold("triangle", 512, 513, 0.9, 0.24, 0.7),
    ),
  },
  // Its end, arriving thin over the Ring; and from the dark, on the map.
  answerFar: {
    recording: "story-answer-far",
    clear: 1300,
    recipe: recipe(-20, hold("triangle", 513, 511, 0.9, 0.2)),
  },
} satisfies Record<string, CueSpec>;
