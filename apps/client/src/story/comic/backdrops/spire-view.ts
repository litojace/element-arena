/**
 * The camp's far side, the Spire on the horizon (scenery/paint/spire-view.ts).
 *
 * Where to stand (backdrop.ts): Eye line 44. The fence's posts 22. The cast,
 * this side of it: 13 to 15; a second row: 21.
 */
import type { Backdrop } from "./backdrop";

export const SPIRE_VIEW_BACKDROPS = {
  "spire-view": {
    layers: { mid: [{ picture: "spire-view" }] },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
