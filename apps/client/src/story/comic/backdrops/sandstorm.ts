/**
 * Sandstorm Canyon at dusk (chapter 6, panels 5, 5a and 6; painted by
 * scenery/paint/sandstorm.ts): the far mesas in the last light, then the
 * canyon's walls, its hoodoos and its sand. The flat-topped rock someone
 * stands on or behind is a prop, `sandstorm-rock`.
 */
import type { Backdrop } from "./backdrop";

export const SANDSTORM_BACKDROPS = {
  sandstorm: {
    layers: {
      far: [{ picture: "sandstorm-far" }],
      mid: [{ picture: "sandstorm-mid" }],
    },
    ground: "painted",
    light: "late",
  },
} satisfies Record<string, Backdrop>;
