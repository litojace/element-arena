/**
 * The Conductor Ring (chapter 7, panels 9 to 17; painted by scenery/paint/
 * conductor-ring.ts and ring-climb.ts): the great stair up to it, its lower deck, its top in the storm and after it, and
 * its south stair at dawn.
 *
 * Where the cast stands, in percent of the panel's height from its foot
 * (`spot.bottom`). The eye line is at 44 in every picture. The Ring's
 * scenes have their own scale, given with each.
 * - climb: open from 0 to 21, a champion (44 - feet) x 0.93 tall. The lever's
 *   foot is at 17, the stair's at 22; on its steps, each its own size
 *   (paint/ring-stair.ts pointOf).
 * - lower deck: open from 0 to 28, x 1.13. The wall's foot is at 32.
 * - top: open from 0 to 24, x 0.8. The copper ring lies from 5 to 27, the
 *   coils' feet at 27, the barrier's foot at 32. The Twins float over it.
 * - south stair: the deck is open from 20 to 31 only, x 1.07; below 20 is its
 *   upright front. One row, at 24: nearer, the camera comes closer. Its chair
 *   stands at 25. Tread n of the stair is from 20 - 3.6 n to 32 - 3.6 n. The sun
 *   is low on the right (the east): every shade falls to the left.
 */
import { RING_CAP } from "../scenery/ring-cap";
import type { Backdrop } from "./backdrop";

export const CONDUCTOR_RING_BACKDROPS = {
  /** The great stair, the lever thrown: its lamps come on flight by flight. */
  "ring-climb": {
    layers: {
      far: [{ picture: "coilworks-far" }],
      mid: [
        { picture: "ring-climb" },
        ...[1, 2, 3, 4].map((flight) => ({
          picture: `ring-climb-lit-${flight}`,
          at: 400 * flight,
          over: 240,
        })),
      ],
    },
    ground: "painted",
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
    light: "moon",
  },
  /** Close on a face or the ribbon: the Ring and its sky, out of focus. */
  "ring-storm-close": {
    layers: {
      far: [{ picture: "coilworks-far-soft" }],
      mid: [{ picture: "ring-top-soft" }],
    },
    ground: "painted",
    light: "moon",
  },
  "ring-clear-close": {
    layers: {
      far: [{ picture: "coilworks-far-clear-soft" }],
      mid: [{ picture: "ring-top-soft" }],
    },
    ground: "painted",
    light: "moon",
  },
  /** Close on a face on that stair's deck. */
  "ring-stair-close": {
    layers: {
      far: [{ picture: "ring-south-soft" }],
      mid: [{ picture: "ring-deck-close" }],
    },
    ground: "painted",
    sun: "right",
  },
  /** The south stair at dawn, the long road beyond it. */
  "ring-stair": {
    layers: {
      far: [{ picture: "ring-south" }],
      mid: [{ picture: "ring-stair" }],
      near: [{ picture: "ring-cap", box: RING_CAP }],
    },
    ground: "painted",
    sun: "right",
  },
} satisfies Record<string, Backdrop>;
