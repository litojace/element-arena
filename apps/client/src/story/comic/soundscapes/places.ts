/**
 * The story's places as they sound (soundscape.ts says what one is). Levels
 * are of each bed's own (sounds/files/story-beds.ts); `below` and `above`
 * say how much of it reaches the page: the same sea far out is only its low
 * end. Two places that share a bed share its recording and never start it
 * again. Nothing here is a note, or near one: the notes are the plot.
 */
import type { Place, Stray } from "./soundscape";

/** Never sooner than the first, never later than the second (s). */
const birds: Stray = { cue: "birdCall", every: [6, 17], volume: 1 };
const frogs: Stray = { cue: "reedFrog", every: [7, 19], volume: 1 };
const gulls: Stray = { cue: "farGull", every: [8, 21], volume: 1 };
const drips: Stray = { cue: "drip", every: [5, 15], volume: 2 };
const stones: Stray = { cue: "pebbles", every: [11, 27], volume: 2 };
const planks: Stray = { cue: "creak", every: [9, 23], volume: 2.6 };

const ALL = {
  // Stonewool Vale.
  "vale-day": {
    hour: "day",
    beds: [{ bed: "story-bed-meadow", volume: 1.17 }],
    strays: [birds],
  },
  // Nobody up yet: the leaves, and a bird that wonders why.
  "village-asleep": {
    hour: "morning",
    beds: [{ bed: "story-bed-leaves", volume: 0.8, below: 3000 }],
    strays: [{ ...birds, every: [10, 24], volume: 0.7 }],
  },
  "vale-evening": {
    hour: "evening",
    beds: [
      { bed: "story-bed-leaves", volume: 0.75 },
      { bed: "story-bed-night", volume: 0.44 },
    ],
    strays: [frogs],
  },
  "vale-night": {
    hour: "night",
    beds: [
      { bed: "story-bed-night", volume: 1.06 },
      { bed: "story-bed-leaves", volume: 0.37, below: 1500 },
    ],
    strays: [frogs],
  },
  // Under the ground: a little air, and drops.
  "under-the-vale": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 1.09, below: 500 }],
    strays: [drips],
  },
  // On top of the old columns.
  "high-stone": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 1.33 }],
  },
  "among-columns": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 1.1, below: 2500 }],
    strays: [{ ...birds, volume: 0.7 }],
  },
  canyon: {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 1.13, below: 1800 }],
    strays: [stones],
  },
  camp: {
    hour: "day",
    beds: [
      { bed: "story-bed-meadow", volume: 0.9 },
      { bed: "story-bed-wind", volume: 0.51, below: 1500 },
    ],
    strays: [birds],
  },
  // Cragmuff's Coliseum. (Only the story's pages: a match there is silent.)
  "coliseum-day": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 1.1, below: 1500 }],
    strays: [stones],
  },
  "coliseum-evening": {
    hour: "evening",
    beds: [
      { bed: "story-bed-wind", volume: 0.82, below: 1200 },
      { bed: "story-bed-night", volume: 0.41 },
    ],
  },
  "coliseum-night": {
    hour: "night",
    beds: [
      { bed: "story-bed-night", volume: 0.93 },
      { bed: "story-bed-wind", volume: 0.41, below: 900 },
    ],
  },
  // The whole village, at a tussle.
  "coliseum-full": {
    hour: "day",
    beds: [{ bed: "story-bed-crowd", volume: 1.04 }],
  },

  // Pearlwater Shallows. The tide out: the sea a long way off.
  "shore-tide-out": {
    hour: "day",
    beds: [
      { bed: "story-bed-surf", volume: 0.68, below: 900 },
      { bed: "story-bed-wind", volume: 0.61, below: 2000 },
    ],
    strays: [gulls],
  },
  // The tide in: it rolls, and washes close by.
  "shore-tide-in": {
    hour: "day",
    beds: [
      { bed: "story-bed-surf", volume: 1.12 },
      { bed: "story-bed-lap", volume: 0.52 },
    ],
    strays: [gulls],
  },
  reeds: {
    hour: "day",
    beds: [
      { bed: "story-bed-leaves", volume: 0.89, above: 900 },
      { bed: "story-bed-lap", volume: 0.63, below: 2500 },
    ],
    strays: [frogs],
  },
  // Tidelotl's temple: water on stone all round, the sea outside.
  "sea-temple": {
    hour: "day",
    beds: [
      { bed: "story-bed-lap", volume: 0.89 },
      { bed: "story-bed-surf", volume: 0.56, below: 1200 },
    ],
    strays: [drips],
  },
  "under-water": {
    hour: "day",
    beds: [{ bed: "story-bed-surf", volume: 1.2, below: 400 }],
  },
  // Everybody on the dock, and the tide on time.
  "harbor-evening": {
    hour: "evening",
    beds: [
      { bed: "story-bed-surf", volume: 0.97, below: 4000 },
      { bed: "story-bed-lap", volume: 0.65 },
    ],
    strays: [gulls, { ...planks, volume: 2.2 }],
  },
  "sea-night": {
    hour: "night",
    beds: [
      { bed: "story-bed-surf", volume: 0.94, below: 1600 },
      { bed: "story-bed-night", volume: 0.41 },
    ],
    strays: [planks],
  },

  // Inkwell Gardens, dark.
  "gardens-night": {
    hour: "night",
    beds: [
      { bed: "story-bed-leaves", volume: 0.74 },
      { bed: "story-bed-night", volume: 0.49 },
    ],
  },
  "gardens-landing": {
    hour: "night",
    beds: [
      { bed: "story-bed-lap", volume: 0.89 },
      { bed: "story-bed-night", volume: 0.55 },
    ],
    strays: [planks],
  },
  // Inside, by the stove.
  teahouse: {
    hour: "night",
    beds: [
      { bed: "story-bed-hearth", volume: 0.74 },
      { bed: "story-bed-leaves", volume: 0.23, below: 1000 },
    ],
  },
  // Inside, the garden behind paper walls.
  workshop: {
    hour: "night",
    beds: [{ bed: "story-bed-leaves", volume: 0.82, below: 1100 }],
  },
  // The Lantern Yard: not even an insect.
  "lantern-yard": {
    hour: "night",
    beds: [{ bed: "story-bed-leaves", volume: 0.75, below: 1500 }],
  },

  // Dozy Heights, up in the clouds: wind under everything.
  "heights-dusk": {
    hour: "evening",
    beds: [
      { bed: "story-bed-wind", below: 1500 },
      { bed: "story-bed-leaves", volume: 0.43, below: 2500 },
    ],
    strays: [planks],
  },
  // By Snoozaku's nest, where it is softest.
  "heights-night": {
    hour: "night",
    beds: [{ bed: "story-bed-wind", volume: 1.06, below: 700 }],
  },
  "heights-morning": {
    hour: "morning",
    beds: [{ bed: "story-bed-wind", volume: 1.06, below: 1200 }],
    strays: [{ ...birds, every: [10, 24], volume: 0.7 }],
  },

  // Home at the Plaza, by the wishing fountain.
  "plaza-evening": {
    hour: "evening",
    beds: [
      { bed: "story-bed-lap", volume: 0.85, above: 700 },
      { bed: "story-bed-leaves", volume: 0.55, below: 2500 },
    ],
  },
  "plaza-night": {
    hour: "night",
    beds: [
      { bed: "story-bed-night", volume: 0.78 },
      { bed: "story-bed-lap", volume: 0.6, above: 700 },
    ],
  },

  // Prism Promenade. Bright at midnight, so no insect sings: people do.
  "promenade-bright": {
    hour: "night",
    beds: [
      { bed: "story-bed-crowd", volume: 0.63, below: 900 },
      { bed: "story-bed-lap", volume: 0.56, above: 900 },
    ],
  },
  // Its gardens, behind the glass: water, and leaves.
  "promenade-garden": {
    hour: "night",
    beds: [
      { bed: "story-bed-lap", volume: 0.74 },
      { bed: "story-bed-leaves", volume: 0.55 },
    ],
  },
  "promenade-shade": {
    hour: "night",
    beds: [{ bed: "story-bed-leaves", volume: 0.87 }],
    strays: [drips],
  },
  // All glass, and nobody else in it.
  "sun-atrium": {
    hour: "night",
    beds: [{ bed: "story-bed-wind", volume: 1.07, below: 600 }],
  },
  "promenade-dusk": {
    hour: "evening",
    beds: [
      { bed: "story-bed-crowd", volume: 0.52, below: 900 },
      { bed: "story-bed-leaves", volume: 0.58 },
    ],
  },
  // It got dark, and the insects came back.
  "promenade-night": {
    hour: "night",
    beds: [
      { bed: "story-bed-night", volume: 0.88 },
      { bed: "story-bed-leaves", volume: 0.41, below: 1500 },
    ],
  },

  // Candlewax Peaks, every hearth cold.
  "peaks-cold": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 1.22 }],
    strays: [stones],
  },
  "peaks-indoors": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 1.11, below: 600 }],
  },
  sandstorm: {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 1.31, above: 400 }],
  },
  "peaks-night": {
    hour: "night",
    beds: [
      { bed: "story-bed-wind", volume: 0.87, below: 1000 },
      { bed: "story-bed-night", volume: 0.4 },
    ],
  },
  "peaks-morning": {
    hour: "morning",
    beds: [{ bed: "story-bed-wind", volume: 1.06, below: 1300 }],
    strays: [{ ...birds, every: [10, 24], volume: 0.7 }],
  },
  // The first hearth is lit.
  "peaks-hearth": {
    hour: "day",
    beds: [
      { bed: "story-bed-hearth", volume: 0.73 },
      { bed: "story-bed-wind", volume: 0.52, below: 1000 },
    ],
  },
  "peaks-grove": {
    hour: "day",
    beds: [
      { bed: "story-bed-leaves", volume: 0.8 },
      { bed: "story-bed-wind", volume: 0.49, below: 1000 },
    ],
    strays: [{ ...birds, volume: 0.7 }],
  },
  "sky-terrace": {
    hour: "evening",
    beds: [{ bed: "story-bed-wind", volume: 1.24, below: 2500 }],
  },
  "sky-terrace-lit": {
    hour: "night",
    beds: [
      { bed: "story-bed-hearth", volume: 0.71 },
      { bed: "story-bed-wind", volume: 0.66, below: 1500 },
    ],
  },
  festival: {
    hour: "night",
    beds: [
      { bed: "story-bed-crowd", volume: 0.65, below: 1200 },
      { bed: "story-bed-hearth", volume: 0.59 },
    ],
  },

  // Coilworks, under its split storm.
  "coilworks-rain": {
    hour: "night",
    beds: [{ bed: "story-bed-rain", volume: 1.16 }],
  },
  // Under a roof, the rain on it.
  "coilworks-indoors": {
    hour: "night",
    beds: [{ bed: "story-bed-rain", volume: 1.02, below: 1100 }],
  },
  "ring-storm": {
    hour: "night",
    beds: [
      { bed: "story-bed-rain", volume: 0.94 },
      { bed: "story-bed-wind", volume: 0.82, below: 1200 },
    ],
  },
  // The rain is over.
  "coilworks-clear": {
    hour: "night",
    beds: [
      { bed: "story-bed-wind", volume: 0.89, below: 900 },
      { bed: "story-bed-night", volume: 0.34 },
    ],
  },
  "magnet-yard-long-ago": {
    hour: "evening",
    beds: [{ bed: "story-bed-wind", volume: 1.02, below: 1300 }],
  },
  "ring-dawn": {
    hour: "morning",
    beds: [
      { bed: "story-bed-wind", volume: 0.9, below: 1500 },
      { bed: "story-bed-crowd", volume: 0.39, below: 900 },
    ],
  },

  // The Roots: air that hardly moves, and a drop, seldom. It says nothing
  // of who is down there.
  roots: {
    hour: "night",
    beds: [{ bed: "story-bed-wind", volume: 1.07, below: 450 }],
    strays: [{ ...drips, every: [8, 23], volume: 1.6 }],
  },
} satisfies Record<string, Place>;

export type PlaceId = keyof typeof ALL;
export const PLACES: Readonly<Record<PlaceId, Place>> = ALL;
