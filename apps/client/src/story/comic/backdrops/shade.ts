/**
 * The Shade (chapter 5; painted by scenery/paint/shade.ts): the bright
 * garden far off, and the vine pergola with its hammocks over the cast.
 */
import type { Backdrop } from "./backdrop";

export const SHADE_BACKDROPS = {
  shade: {
    layers: { far: [{ picture: "shade-far" }], mid: [{ picture: "shade" }] },
    ground: "painted",
  },
  "shade-soft": {
    layers: {
      far: [{ picture: "shade-far-soft" }],
      mid: [{ picture: "shade-soft" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
