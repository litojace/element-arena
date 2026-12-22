/**
 * Sandstorm Canyon at dusk (chapter 6, panels 5, 5a and 6; painted by
 * scenery/paint/canyon.ts): the far mesas in the last light, then the
 * canyon's walls, its hoodoos and its sand. The flat-topped rock someone
 * stands on or behind is a prop, `canyon-rock`.
 */
import type { Backdrop } from "./backdrop";

export const CANYON_BACKDROPS = {
  canyon: {
    layers: {
      far: [{ picture: "canyon-far" }],
      mid: [{ picture: "canyon-mid" }],
    },
    ground: "painted",
    light: "late",
  },
} satisfies Record<string, Backdrop>;
