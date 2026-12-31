/**
 * The Conductor Ring (chapter 7, panels 9 to 17; painted by scenery/paint/
 * conductor-ring.ts and ring-climb.ts): the great stair up to it, its lower deck, its top in the storm and after it, and
 * its south stair at dawn.
 *
 * The Ring's scenes have their own scale: a figure is (44 - feet) x .93 tall
 * at the climb, x 1.13 on the lower deck, x .8 at the top, x 1.07 on the south
 * stair. Each `floor` says how far back they may stand. Besides:
 * - climb: on its steps, each its own size (paint/ring-stair.ts pointOf).
 * - top: the copper ring lies from 5 to 27. The Twins float over it.
 * - south stair: the deck is open from 20 only; below is its upright front. One
 *   row, at 24: nearer, the camera comes closer. Tread n of the stair is from
 *   20 - 3.6 n to 32 - 3.6 n. The sun is low on the right (the east): every
 *   shade falls to the left.
 */
import { RING_CAP } from "../scenery/ring-cap";
import type { Backdrop, Floor } from "./backdrop";
import { LOW_RIGHT } from "./ground-lights";

/** The deck at the foot of the great stair, up to the wall. */
const CLIMB: Floor = {
  eye: 44,
  wall: 28,
  things: [
    { what: "the lever", from: 1035, to: 1155, foot: 17 },
    { what: "the stair", from: 1270, to: 2330, foot: 21 },
  ],
};

/** The lower deck, up to the wall. */
const LOWER: Floor = {
  eye: 44,
  wall: 32,
  things: [
    { what: "the stair", from: 1565, to: 2035, foot: 30 },
    { what: "the capacitors", from: 2560, to: 2810, foot: 29 },
    { what: "the instruments", from: 3015, to: 3180, foot: 28 },
    { what: "a cable drum", from: 3310, to: 3430, foot: 22 },
  ],
};

/** The top, up to its barrier. */
const TOP: Floor = {
  eye: 44,
  wall: 32,
  things: [
    { what: "a coil", from: 460, to: 660, foot: 27 },
    { what: "a coil", from: 2940, to: 3140, foot: 27 },
  ],
};

/** The deck at the head of the south stair, up to its barrier. */
const SOUTH_DECK: Floor = {
  eye: 44,
  wall: 31,
  things: [{ what: "the chair", from: 1035, to: 1145, foot: 25 }],
};

/** When each flight of the great stair lights up, ms, from the foot up. */
export const CLIMB_LIGHTS = [400, 800, 1200, 1600];

export const CONDUCTOR_RING_BACKDROPS = {
  /** The great stair, the lever thrown: its lamps come on flight by flight. */
  "ring-climb": {
    layers: {
      far: [{ picture: "coilworks-far" }],
      mid: [
        { picture: "ring-climb" },
        ...CLIMB_LIGHTS.map((at, flight) => ({
          picture: `ring-climb-lit-${flight + 1}`,
          at,
          over: 240,
        })),
      ],
    },
    ground: "painted",
    floor: CLIMB,
    light: "moon",
  },
  /** The lower deck, switch three's lever thrown at the left. */
  "ring-lower": {
    layers: {
      far: [{ picture: "coilworks-far" }],
      mid: [{ picture: "ring-lower" }],
      near: [{ picture: "ring-lever", anchor: "left" }],
    },
    ground: "painted",
    floor: LOWER,
    light: "moon",
  },
  /** Close on a face there: the lower deck out of focus. */
  "ring-lower-close": {
    layers: {
      far: [{ picture: "coilworks-far-soft" }],
      mid: [{ picture: "ring-lower-soft" }],
    },
    ground: "painted",
    floor: LOWER,
    light: "moon",
  },
  /** The top while the Twins argue: every coil live. */
  "ring-storm": {
    layers: {
      far: [{ picture: "coilworks-far" }],
      mid: [{ picture: "ring-top" }, { picture: "ring-top-live" }],
      near: [{ picture: "ring-coil", anchor: "left" }],
    },
    ground: "painted",
    floor: TOP,
    light: "moon",
  },
  /** The top after it, over the barrier's copper cap. */
  "ring-clear": {
    layers: {
      far: [{ picture: "coilworks-far-clear" }],
      mid: [{ picture: "ring-top" }],
      near: [{ picture: "ring-cap", box: RING_CAP }],
    },
    ground: "painted",
    floor: TOP,
    light: "moon",
  },
  /** The same, by a coil that has gone silent. */
  "ring-silent": {
    layers: {
      far: [{ picture: "coilworks-far-clear" }],
      mid: [{ picture: "ring-top" }],
      near: [{ picture: "ring-coil-still", anchor: "left" }],
    },
    ground: "painted",
    floor: TOP,
    light: "moon",
  },
  /** Close on a face or the ribbon: the Ring and its sky, out of focus. */
  "ring-storm-close": {
    layers: {
      far: [{ picture: "coilworks-far-soft" }],
      mid: [{ picture: "ring-top-soft" }],
    },
    ground: "painted",
    floor: TOP,
    light: "moon",
  },
  "ring-clear-close": {
    layers: {
      far: [{ picture: "coilworks-far-clear-soft" }],
      mid: [{ picture: "ring-top-soft" }],
    },
    ground: "painted",
    floor: TOP,
    light: "moon",
  },
  /** Close on a face on that stair's deck. */
  "ring-stair-close": {
    layers: {
      far: [{ picture: "ring-south-soft" }],
      mid: [{ picture: "ring-deck-close" }],
    },
    ground: "painted",
    shadows: LOW_RIGHT,
  },
  /** The south stair at dawn, the long road beyond it. */
  "ring-stair": {
    layers: {
      far: [{ picture: "ring-south" }],
      mid: [{ picture: "ring-stair" }],
      near: [{ picture: "ring-cap", box: RING_CAP }],
    },
    ground: "painted",
    floor: SOUTH_DECK,
    shadows: LOW_RIGHT,
  },
} satisfies Record<string, Backdrop>;
