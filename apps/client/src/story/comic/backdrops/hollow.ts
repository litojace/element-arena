/** The Crystal Hollow, a cave of amber (scenery/paint/hollow.ts). */
import type { Backdrop } from "./backdrop";

export const HOLLOW_BACKDROPS = {
  hollow: {
    layers: {
      far: [{ picture: "hollow-far" }],
      mid: [
        { picture: "hollow-mid" },
        { picture: "hollow-glow", motion: "breathe" },
      ],
    },
    ground: "painted",
    light: "dim",
  },
} satisfies Record<string, Backdrop>;
