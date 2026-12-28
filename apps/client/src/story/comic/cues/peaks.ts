/**
 * Candlewax Peaks' sounds, from chapter 6's sound notes
 * (docs/story/chapter-6.md on claude/story-design). Any comic may play them.
 * A cheer from the kids is the Shallows' `cheer`, a bubble's soft pop their
 * `blip`; the breath in the dark is the Heights' `gasp`; Lumoth's wings and the embers hissing out are the Promenade's
 * `flutter` and `sizzle`; the storm's two claps are the Coilworks' `thunder`
 * and `grumble`; the hidden hum and the Keeper's LA are everyone's (notes.ts).
 */
import type { NoiseLayer, ToneLayer } from "../../../sfx";
import type { CueSpec } from "./cue";
import { bubble, recipe, ring, rush } from "./recipe-parts";

/** A snap of burning wood, a tap, a creak's tick: noise, gone at once. */
const snap = (at: number, hz: number, level: number, length = 0.04) =>
  rush(length, hz, hz * 0.7, level, { at, attack: 0.003 });
/** Fire's own breath, low and uneven, under its snaps. */
const blaze = (length: number, level: number): NoiseLayer =>
  rush(length, 620, 480, level, { flutter: { rate: 9, depth: 0.5 } });
/** One "ha" of a laugh: a voice that drops. */
const ha = (at: number, hz: number, level: number): ToneLayer => ({
  tone: "sawtooth",
  at,
  from: hz,
  to: hz * 0.8,
  length: 0.11,
  attack: 0.012,
  level,
  filter: { type: "bandpass", from: 1500, to: 1200, q: 0.7 },
});
/** Lumiwick's laugh: eight of them, tumbling down. */
const cackle = Array.from({ length: 8 }, (_, i) =>
  ha(i * 0.16, 620 - i * 25, 0.24 - i * 0.016),
);
/** Something stretched, creaking faster as it tightens. */
const creaking = (ticks: number, length: number, hz: number) =>
  Array.from({ length: ticks }, (_, i) =>
    snap(length * Math.sqrt(i / ticks), hz, 0.12 + (0.14 * i) / ticks),
  );

export const PEAKS_CUES = {
  // Wind on bare rock, up on the slope and in the canyon.
  rockWind: {
    recording: "story-rock-wind",
    recipe: recipe(
      0.5,
      rush(1.6, 480, 760, 0.2, { flutter: { rate: 2, depth: 0.4 } }),
    ),
  },
  // Lumiwick laughing, near enough to hear the words.
  cackle: { recording: "story-cackle", recipe: recipe(1.5, ...cackle) },
  // The same, far up, with the cliffs answering.
  cackleFar: { recording: "story-cackle-far", recipe: recipe(-7, ...cackle) },
  // A kettle, starting to sing.
  kettleSings: {
    recording: "story-kettle-sings",
    recipe: recipe(-8, rush(1.5, 1800, 2200, 0.1), {
      tone: "sine",
      at: 0.6,
      from: 1150,
      to: 1750,
      length: 0.9,
      attack: 0.45,
      level: 0.1,
    }),
  },
  // Pyranda's squeak; higher (`semitones`) when it is happy.
  pyrandaSqueak: {
    recording: "story-pyranda-squeak",
    recipe: recipe(-10, {
      tone: "triangle",
      from: 2500,
      to: 2150,
      length: 0.24,
      attack: 0.03,
      hold: 0.3,
      level: 0.12,
    }),
  },
  // Logs settling, as somebody hides behind them.
  logs: {
    recording: "story-logs",
    recipe: recipe(
      -11,
      ...[0, 0.13, 0.3, 0.45, 0.62].map((at, i) =>
        bubble(at, 260 + (i % 3) * 70, 0.26 - i * 0.03, 0.09),
      ),
      ...[0, 0.13, 0.3].map((at) => snap(at, 1300, 0.14)),
    ),
  },
  // Paper lanterns rustling on their cords.
  paper: {
    recording: "story-paper",
    recipe: recipe(
      -3,
      rush(1.1, 3400, 2600, 0.14, { flutter: { rate: 13, depth: 0.9 } }),
    ),
  },
  // Lumoth, up all night: one small, high yawn.
  smallYawn: {
    recording: "story-small-yawn",
    recipe: recipe(-8.5, rush(1.1, 2100, 1100, 0.18), {
      tone: "triangle",
      at: 0.07,
      from: 640,
      to: 300,
      length: 1,
      attack: 0.02,
      level: 0.1,
    }),
  },
  // A rocking chair, back and forth.
  chair: {
    recording: "story-chair",
    recipe: recipe(
      1.5,
      ...creaking(4, 0.22, 900),
      ...creaking(4, 0.25, 740).map((l) => ({ ...l, at: l.at! + 0.62 })),
    ),
  },
  // A cold hearth catching: a breath of fire, then its first snaps.
  fireCatch: {
    recording: "story-fire-catch",
    recipe: recipe(
      0,
      rush(0.8, 420, 900, 0.3),
      blaze(1.5, 0.1),
      ...[0.45, 0.7, 0.95, 1.2, 1.4].map((at) => snap(at, 2600, 0.24)),
    ),
  },
  // A door opening on the square.
  door: {
    recording: "story-door",
    recipe: recipe(
      -2,
      bubble(0.05, 190, 0.3, 0.08),
      snap(0.05, 1500, 0.2),
      ...creaking(6, 0.25, 1100).map((l) => ({ ...l, at: l.at! + 0.32 })),
    ),
  },
  // The whole village, cheering softly.
  softCheer: {
    recording: "story-soft-cheer",
    recipe: recipe(
      -3,
      rush(1.6, 700, 1000, 0.22, { flutter: { rate: 5, depth: 0.4 } }),
    ),
  },
  // A chestnut rolling off, far across the grove.
  nut: {
    recording: "story-nut",
    recipe: recipe(
      0,
      snap(0, 1800, 0.2),
      snap(0.16, 1800, 0.1),
      rush(1.3, 1500, 1100, 0.1, {
        at: 0.2,
        attack: 0.05,
        flutter: { rate: 17, depth: 0.8 },
      }),
    ),
  },
  // A rush of hot air: Lumiwick swings low over your head.
  hotAir: {
    recording: "story-hot-air",
    recipe: recipe(0, rush(1.6, 700, 320, 0.34, { attack: 0.35 })),
  },
  // Its flame, fluttering beside you.
  flameFlutters: {
    recording: "story-flame-flutters",
    recipe: recipe(-1, blaze(1.6, 0.24)),
  },
  // The Terrace's three braziers, crackling.
  fires: {
    recording: "story-fires",
    recipe: recipe(
      3.5,
      blaze(1.6, 0.16),
      ...[0.2, 0.45, 0.55, 0.8, 1, 1.15, 1.4].map((at, i) =>
        snap(at, 2200 + (i % 3) * 700, 0.12),
      ),
    ),
  },
  // A flame sets itself down: a soft touch, and a puff.
  softLanding: {
    recording: "story-soft-landing",
    recipe: recipe(
      -6,
      bubble(0.04, 210, 0.3, 0.14),
      rush(0.8, 1100, 700, 0.1, { attack: 0.06 }),
    ),
  },
  // A knot pulled tight.
  knot: {
    recording: "story-knot",
    recipe: recipe(2, ...creaking(7, 0.5, 1000), snap(0.52, 1600, 0.3)),
  },
  // The kite's string, creaking under the pull.
  kiteString: {
    recording: "story-string",
    recipe: recipe(0, ...creaking(7, 0.8, 1250), ring(0.1, 330, 0.02, 0.7)),
  },
} satisfies Record<string, CueSpec>;
