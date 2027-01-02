/**
 * The Shade (chapter 5; modeled in scripts/comic-blender): the bright
 * garden far off, and the vine pergola with its hammocks over the cast.
 */
import type { Backdrop } from "./backdrop";

export const SHADE_BACKDROPS = {
  shade: {
    layers: { far: [{ picture: "shade-far" }], mid: [{ picture: "shade" }] },
    ground: "painted",
    floor: {
      eye: 44,
      wall: 25.5,
      things: [
        { what: "the left post", from: 985, to: 1035, foot: 21.5 },
        {
          what: "the bench",
          from: 1525,
          to: 2075,
          foot: 15,
          surface: { back: 26.3, front: 25.4 },
        },
        { what: "the right post", from: 2565, to: 2612, foot: 21.5 },
      ],
    },
  },
  /** The last light gone: a hammock, and one small lamp of a moth. */
  "shade-dusk": {
    layers: {
      far: [{ picture: "shade-dusk-far" }],
      mid: [{ picture: "shade-dusk" }],
    },
    ground: "painted",
    floor: {
      eye: 44,
      wall: 25.5,
      things: [
        { what: "the bench", from: 645, to: 1205, foot: 15 },
        { what: "a post", from: 1705, to: 1755, foot: 21.5 },
        { what: "a post", from: 2390, to: 2435, foot: 21.5 },
      ],
    },
    light: "moon",
  },
  "shade-soft": {
    layers: {
      far: [{ picture: "shade-far-soft" }],
      mid: [{ picture: "shade-soft" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
