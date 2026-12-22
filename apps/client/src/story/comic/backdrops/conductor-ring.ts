/**
 * The Conductor Ring (chapter 7, panels 9 to 17; painted by scenery/paint/
 * conductor-ring.ts and ring-climb.ts): the great stair up to it, its lower deck, its top in the storm and after it, and
 * its south stair at dawn.
 */
import { RING_CAP } from "../scenery/ring-cap";
import type { Backdrop } from "./backdrop";

/** The great stair, the lever thrown: its lights come on flight by flight. */
const climb = (light: string): Backdrop => ({
  layers: {
    far: [{ picture: "coilworks-far" }],
    mid: [
      { picture: "ring-climb" },
      ...[1, 2, 3, 4].map((flight) => ({
        picture: `${light}-${flight}`,
        at: 400 * flight,
        over: 240,
      })),
    ],
  },
  ground: "painted",
  light: "moon",
});

export const CONDUCTOR_RING_BACKDROPS = {
  "ring-climb-lamps": climb("ring-climb-lit"),
  "ring-climb-edges": climb("ring-climb-edge"),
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
    ground: "none",
    light: "moon",
  },
  "ring-clear-close": {
    layers: {
      far: [{ picture: "coilworks-far-clear-soft" }],
      mid: [{ picture: "ring-top-soft" }],
    },
    ground: "none",
    light: "moon",
  },
  /** The south stair at dawn, the long road beyond it. */
  "ring-stair": {
    layers: {
      far: [{ picture: "ring-south" }],
      mid: [{ picture: "ring-stair" }],
      near: [{ picture: "ring-cap", box: RING_CAP }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
