/**
 * Inside Echo Canyon, the Coliseum at its end (scenery/paint/canyon.ts).
 *
 * Where to stand (backdrop.ts): Eye line 44. The nearest walls' feet 26 at
 * the sides, 41 at the far end; low stones only on the ground between. The
 * cast: 12 to 17.
 */
import type { Backdrop } from "./backdrop";

export const CANYON_BACKDROPS = {
  canyon: {
    layers: { mid: [{ picture: "canyon-deep" }] },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
