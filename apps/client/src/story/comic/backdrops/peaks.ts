/**
 * Candlewax Peaks from the road in, at dusk (chapter 6; painted by
 * scenery/paint/peaks.ts):
 *
 * - far: the deep orange sky, the far cones and the lava field;
 * - middle: the slope in its benches, Hearthhollow's nine cold houses, the
 *   Wax Steps under their wax, the Wish Wall and the Terrace on top;
 * - near: the cold offering urn by the road, a web across its mouth.
 */
import type { Backdrop } from "./backdrop";

export const PEAKS_BACKDROPS = {
  "peaks-wide": {
    layers: {
      far: [{ picture: "peaks-far" }],
      mid: [{ picture: "peaks-mid" }],
      near: [{ picture: "peaks-urn", anchor: "left" }],
    },
    ground: "painted",
    light: "dusk",
  },
} satisfies Record<string, Backdrop>;
