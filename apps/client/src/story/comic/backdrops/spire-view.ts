/** The camp's far side, the Spire on the horizon (scenery/paint/spire-view.ts). */
import type { Backdrop } from "./backdrop";

export const SPIRE_VIEW_BACKDROPS = {
  "spire-view": {
    layers: { mid: [{ picture: "spire-view" }] },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
