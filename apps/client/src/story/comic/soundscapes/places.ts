/**
 * The story's places as they sound (soundscape.ts says what one is). Levels
 * are of each bed's own (sounds/files/story-beds.ts); `below` and `above`
 * say how much of it reaches the page: the same sea far out is only its low
 * end. Two places that share a bed share its recording and never start it
 * again. Nothing here is a note, or near one: the notes are the plot.
 */
import type { Place, Stray } from "./soundscape";

/** Never sooner than the first, never later than the second (s). */
const birds: Stray = { cue: "birdCall", every: [6, 17], volume: 0.7 };
const frogs: Stray = { cue: "reedFrog", every: [7, 19], volume: 0.7 };
const gulls: Stray = { cue: "farGull", every: [8, 21], volume: 0.8 };
const drips: Stray = { cue: "drip", every: [5, 15], volume: 0.4 };
const stones: Stray = { cue: "pebbles", every: [11, 27], volume: 0.35 };
const planks: Stray = { cue: "creak", every: [9, 23], volume: 0.3 };

const ALL = {
  // Stonewool Vale.
  "vale-day": {
    hour: "day",
    beds: [{ bed: "story-bed-meadow" }],
    strays: [birds],
  },
  // Nobody up yet: the leaves, and a bird that wonders why.
  "village-asleep": {
    hour: "morning",
    beds: [{ bed: "story-bed-leaves", volume: 0.6, below: 3000 }],
    strays: [{ ...birds, every: [10, 24], volume: 0.5 }],
  },
  "vale-evening": {
    hour: "evening",
    beds: [
      { bed: "story-bed-leaves", volume: 0.6 },
      { bed: "story-bed-night", volume: 0.35 },
    ],
    strays: [frogs],
  },
  "vale-night": {
    hour: "night",
    beds: [
      { bed: "story-bed-night" },
      { bed: "story-bed-leaves", volume: 0.35, below: 1500 },
    ],
    strays: [frogs],
  },
  // Under the ground: a little air, and drops.
  "under-the-vale": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 0.8, below: 500 }],
    strays: [drips],
  },
  // On top of the old columns.
  "high-stone": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 1.15 }],
  },
  "among-columns": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 0.85, below: 2500 }],
    strays: [{ ...birds, volume: 0.5 }],
  },
  canyon: {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 0.9, below: 1800 }],
    strays: [stones],
  },
  camp: {
    hour: "day",
    beds: [
      { bed: "story-bed-meadow", volume: 0.7 },
      { bed: "story-bed-wind", volume: 0.4, below: 1500 },
    ],
    strays: [birds],
  },
  // Cragmuff's Coliseum. (Only the story's pages: a match there is silent.)
  "coliseum-day": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 0.85, below: 1500 }],
    strays: [stones],
  },
  "coliseum-evening": {
    hour: "evening",
    beds: [
      { bed: "story-bed-wind", volume: 0.6, below: 1200 },
      { bed: "story-bed-night", volume: 0.3 },
    ],
  },
  "coliseum-night": {
    hour: "night",
    beds: [
      { bed: "story-bed-night", volume: 0.8 },
      { bed: "story-bed-wind", volume: 0.35, below: 900 },
    ],
  },
  // The whole village, at a tussle.
  "coliseum-full": {
    hour: "day",
    beds: [{ bed: "story-bed-crowd" }],
  },

  // Pearlwater Shallows. The tide out: the sea a long way off.
  "shore-tide-out": {
    hour: "day",
    beds: [
      { bed: "story-bed-surf", volume: 0.5, below: 900 },
      { bed: "story-bed-wind", volume: 0.45, below: 2000 },
    ],
    strays: [gulls],
  },
  // The tide in: it rolls, and washes close by.
  "shore-tide-in": {
    hour: "day",
    beds: [
      { bed: "story-bed-surf", volume: 1.1 },
      { bed: "story-bed-lap", volume: 0.5 },
    ],
    strays: [gulls],
  },
  reeds: {
    hour: "day",
    beds: [
      { bed: "story-bed-leaves", volume: 0.7, above: 900 },
      { bed: "story-bed-lap", volume: 0.5, below: 2500 },
    ],
    strays: [frogs],
  },
  // Tidelotl's temple: water on stone all round, the sea outside.
  "sea-temple": {
    hour: "day",
    beds: [
      { bed: "story-bed-lap", volume: 0.8 },
      { bed: "story-bed-surf", volume: 0.5, below: 1200 },
    ],
    strays: [drips],
  },
  "under-water": {
    hour: "day",
    beds: [{ bed: "story-bed-surf", volume: 0.9, below: 400 }],
  },
  // Everybody on the dock, and the tide on time.
  "harbor-evening": {
    hour: "evening",
    beds: [
      { bed: "story-bed-surf", volume: 0.9, below: 4000 },
      { bed: "story-bed-lap", volume: 0.6 },
    ],
    strays: [gulls, { ...planks, volume: 0.25 }],
  },
  "sea-night": {
    hour: "night",
    beds: [
      { bed: "story-bed-surf", volume: 0.8, below: 1600 },
      { bed: "story-bed-night", volume: 0.35 },
    ],
    strays: [planks],
  },

  // Inkwell Gardens, dark.
  "gardens-night": {
    hour: "night",
    beds: [
      { bed: "story-bed-leaves", volume: 0.6 },
      { bed: "story-bed-night", volume: 0.4 },
    ],
  },
  "gardens-landing": {
    hour: "night",
    beds: [
      { bed: "story-bed-lap", volume: 0.8 },
      { bed: "story-bed-night", volume: 0.5 },
    ],
    strays: [planks],
  },
  // Inside, by the stove.
  teahouse: {
    hour: "night",
    beds: [
      { bed: "story-bed-hearth", volume: 0.8 },
      { bed: "story-bed-leaves", volume: 0.25, below: 1000 },
    ],
  },
  // Inside, the garden behind paper walls.
  workshop: {
    hour: "night",
    beds: [{ bed: "story-bed-leaves", volume: 0.65, below: 1100 }],
  },
  // The Lantern Yard: not even an insect.
  "lantern-yard": {
    hour: "night",
    beds: [{ bed: "story-bed-leaves", volume: 0.55, below: 1500 }],
  },
} satisfies Record<string, Place>;

export type PlaceId = keyof typeof ALL;
export const PLACES: Readonly<Record<PlaceId, Place>> = ALL;
