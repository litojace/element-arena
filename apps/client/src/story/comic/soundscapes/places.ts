/**
 * The story's places as they sound (soundscape.ts says what one is): what
 * the picture plainly shows, now and then, with quiet between; nothing where
 * it shows nothing that sounds. Levels are of each bed's own
 * (sounds/files/story-beds.ts). Two places that share a bed share its
 * recording and never start it again. Nothing here is a note, or near one:
 * the notes are the plot.
 *
 * No animal goes on and on here (owner, 31 Dec: "Sao tiếng gì giống chim kêu
 * ở background vậy. Ồn và nhức đầu"). Late at night among trees there are
 * crickets, a few chirps and a long rest, alone (owner, the same night: "tiếng dế kêu ... nhỏ nhỏ trong background là hay").
 */
import type { Place } from "./soundscape";

/** The crickets' share: their loudest chirp is 23 dB under the clear sound
 *  of a panel (the effect rung, cues/rungs.ts) at today's PLACE_LEVEL
 *  (comic-soundscape.ts): change one, change the other. */
const CRICKETS = 0.58;
/** Owner, 31 Dec: "tiếng dế kêu ... nhỏ nhỏ trong background là hay". */
const CRICKETS_ALONE = "The crickets are small, and heard alone.";

const ALL = {
  // Stonewool Vale: its trees.
  "vale-day": { hour: "day", beds: [{ bed: "story-bed-leaves" }] },
  // Nobody up yet.
  "village-asleep": {
    hour: "morning",
    beds: [{ bed: "story-bed-leaves", volume: 0.8 }],
  },
  "vale-evening": {
    hour: "evening",
    beds: [{ bed: "story-bed-leaves", volume: 0.9 }],
  },
  // The old well runs over, and down the road.
  "well-runs-over": {
    hour: "evening",
    beds: [{ bed: "story-bed-trickle", volume: 0.9 }],
  },
  // Its crickets, and nothing under them.
  "vale-night": {
    hour: "night",
    beds: [{ bed: "story-bed-crickets", volume: CRICKETS }],
    noMusic: CRICKETS_ALONE,
  },
  // Down by the well's stones: nothing there makes a sound.
  "well-night": {
    hour: "night",
    beds: [],
    noMusic: "Everybody waits for the well to answer.",
  },
  // Under the ground: a drop, seldom.
  "under-the-vale": {
    hour: "day",
    beds: [{ bed: "story-bed-drips", volume: 0.8 }],
  },
  // On top of the old columns.
  "high-stone": { hour: "day", beds: [{ bed: "story-bed-wind" }] },
  "among-columns": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 0.8 }],
  },
  canyon: { hour: "day", beds: [{ bed: "story-bed-wind", volume: 0.9 }] },
  camp: { hour: "day", beds: [{ bed: "story-bed-wind", volume: 0.8 }] },
  // Cragmuff's Coliseum. (Only the story's pages: a match there is silent.)
  "coliseum-day": {
    hour: "day",
    beds: [{ bed: "story-bed-wind", volume: 0.8 }],
  },
  "coliseum-evening": {
    hour: "evening",
    beds: [{ bed: "story-bed-wind", volume: 0.75 }],
  },
  // The stands are full, and have been since noon.
  "coliseum-full-late": {
    hour: "evening",
    beds: [{ bed: "story-bed-crowd", volume: 0.8 }],
  },
  "coliseum-night": {
    hour: "night",
    beds: [{ bed: "story-bed-wind", volume: 0.7 }],
  },
  // The whole village, at a tussle.
  "coliseum-full": { hour: "day", beds: [{ bed: "story-bed-crowd" }] },

  // Pearlwater Shallows. The tide out: the sea a long way off.
  "shore-tide-out": {
    hour: "day",
    beds: [{ bed: "story-bed-surf", volume: 0.5 }],
  },
  // The tide in: it rolls close by.
  "shore-tide-in": { hour: "day", beds: [{ bed: "story-bed-surf" }] },
  reeds: {
    hour: "day",
    beds: [
      { bed: "story-bed-leaves", volume: 0.7 },
      { bed: "story-bed-lap", volume: 0.6 },
    ],
  },
  // Tidelotl's temple: water on stone all round.
  "sea-temple": { hour: "day", beds: [{ bed: "story-bed-lap", volume: 0.9 }] },
  // Everybody on the dock, and the tide on time.
  "harbor-evening": {
    hour: "evening",
    beds: [{ bed: "story-bed-surf", volume: 0.9 }],
  },
  "sea-night": {
    hour: "night",
    beds: [{ bed: "story-bed-surf", volume: 0.85 }],
  },

  // Inkwell Gardens, dark.
  "gardens-night": {
    hour: "night",
    beds: [{ bed: "story-bed-leaves", volume: 0.8 }],
  },
  // Out among its trees and hedges, away from the houses.
  "gardens-trees": {
    hour: "night",
    beds: [{ bed: "story-bed-crickets", volume: CRICKETS }],
    noMusic: CRICKETS_ALONE,
  },
  // Deep in the maze, where a crow calls: nothing else does.
  "gardens-maze": {
    hour: "night",
    beds: [],
    noMusic: "Lost in the dark, with one crow.",
  },
  // Seen over the lake in front.
  "gardens-lakeside": {
    hour: "night",
    beds: [{ bed: "story-bed-lap", volume: 0.6 }],
  },
  "gardens-landing": {
    hour: "night",
    beds: [{ bed: "story-bed-lap", volume: 0.9 }],
  },
  // Inside, by the stove.
  teahouse: { hour: "night", beds: [{ bed: "story-bed-hearth", volume: 0.8 }] },
  // Inside, behind paper walls: a quiet room.
  workshop: { hour: "night", beds: [] },
  // The Lantern Yard.
  "lantern-yard": {
    hour: "night",
    beds: [{ bed: "story-bed-leaves", volume: 0.7 }],
  },

  // Dozy Heights, up in the clouds.
  "heights-dusk": {
    hour: "evening",
    beds: [{ bed: "story-bed-wind", volume: 0.8 }],
  },
  // By Snoozaku's nest, where it is softest.
  "heights-night": {
    hour: "night",
    beds: [{ bed: "story-bed-wind", volume: 0.6 }],
  },
  "heights-morning": {
    hour: "morning",
    beds: [{ bed: "story-bed-wind", volume: 0.7 }],
  },

  // Home at the Plaza, by the wishing fountain.
  "plaza-evening": {
    hour: "evening",
    beds: [{ bed: "story-bed-trickle", volume: 0.9 }],
  },
  "plaza-night": {
    hour: "night",
    beds: [{ bed: "story-bed-trickle", volume: 0.9 }],
  },

  // Prism Promenade. Bright at midnight, its fountains on.
  "promenade-bright": {
    hour: "night",
    beds: [{ bed: "story-bed-trickle", volume: 0.7 }],
  },
  // Its gardens, behind the glass: water, and leaves.
  "promenade-garden": {
    hour: "night",
    beds: [
      { bed: "story-bed-trickle", volume: 0.8 },
      { bed: "story-bed-leaves", volume: 0.5 },
    ],
  },
  "promenade-shade": {
    hour: "night",
    beds: [{ bed: "story-bed-leaves", volume: 0.8 }],
  },
  // All glass, and nobody else in it.
  "sun-atrium": { hour: "night", beds: [] },
  // Its two fountains run: low and soft, for it is a long stay.
  "atrium-fountains": {
    hour: "night",
    beds: [{ bed: "story-bed-trickle", volume: 0.6 }],
  },
  "promenade-dusk": {
    hour: "evening",
    beds: [{ bed: "story-bed-leaves", volume: 0.8 }],
  },
  // Nobody left on it: its fountains are heard again.
  "promenade-empty": {
    hour: "evening",
    beds: [{ bed: "story-bed-trickle", volume: 0.6 }],
  },
  // It got dark.
  "promenade-night": {
    hour: "night",
    beds: [{ bed: "story-bed-leaves", volume: 0.8 }],
  },

  // Candlewax Peaks, every hearth cold.
  "peaks-cold": { hour: "day", beds: [{ bed: "story-bed-wind" }] },
  // A cold kitchen: nothing in it makes a sound.
  "peaks-indoors": { hour: "day", beds: [] },
  sandstorm: { hour: "day", beds: [{ bed: "story-bed-storm" }] },
  "peaks-night": {
    hour: "night",
    beds: [{ bed: "story-bed-wind", volume: 0.7 }],
  },
  "peaks-morning": {
    hour: "morning",
    beds: [{ bed: "story-bed-wind", volume: 0.75 }],
  },
  // The first hearth is lit.
  "peaks-hearth": { hour: "day", beds: [{ bed: "story-bed-hearth" }] },
  "peaks-grove": {
    hour: "day",
    beds: [{ bed: "story-bed-leaves", volume: 0.9 }],
  },
  "sky-terrace": {
    hour: "evening",
    beds: [{ bed: "story-bed-wind", volume: 0.9 }],
  },
  "sky-terrace-lit": {
    hour: "night",
    beds: [{ bed: "story-bed-hearth", volume: 0.8 }],
  },
  festival: {
    hour: "night",
    beds: [
      { bed: "story-bed-crowd", volume: 0.6 },
      { bed: "story-bed-hearth", volume: 0.7 },
    ],
  },

  // Coilworks, under its split storm.
  "coilworks-rain": { hour: "night", beds: [{ bed: "story-bed-rain" }] },
  // Under a roof, the rain on it.
  "coilworks-indoors": {
    hour: "night",
    beds: [{ bed: "story-bed-rain", volume: 0.5 }],
  },
  "ring-storm": {
    hour: "night",
    beds: [
      { bed: "story-bed-rain", volume: 0.8 },
      { bed: "story-bed-wind", volume: 0.7 },
    ],
  },
  // The rain is over.
  "coilworks-clear": {
    hour: "night",
    beds: [{ bed: "story-bed-wind", volume: 0.7 }],
  },
  "magnet-yard-long-ago": {
    hour: "evening",
    beds: [{ bed: "story-bed-wind", volume: 0.7 }],
  },
  "ring-dawn": {
    hour: "morning",
    beds: [{ bed: "story-bed-wind", volume: 0.7 }],
  },

  // The Roots: a drop, seldom. It says nothing of who is down there.
  roots: { hour: "night", beds: [{ bed: "story-bed-drips", volume: 0.8 }] },
} satisfies Record<string, Place>;

export type PlaceId = keyof typeof ALL;
export const PLACES: Readonly<Record<PlaceId, Place>> = ALL;
