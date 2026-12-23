/**
 * The Crystal Hollow, a cave of amber (scenery/paint/hollow.ts).
 *
 * Where to stand (backdrop.ts): Eye line about 40. The wall's foot 30, the
 * crystals' feet 22 to 25, along it. The cast: 15 to 17; a second row: 21.
 */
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
