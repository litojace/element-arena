/** Inside Echo Canyon, the Coliseum at its end (scenery/paint/canyon.ts). */
import type { Backdrop } from "./backdrop";

export const CANYON_BACKDROPS = {
  canyon: {
    layers: { mid: [{ picture: "canyon-deep" }] },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
