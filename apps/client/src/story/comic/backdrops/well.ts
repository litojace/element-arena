/**
 * Pillarfoot's well from over its rim, dry and brimming
 * (scenery/paint/well.ts). Its lip is a near piece, in front of whoever
 * sits at its bottom or leans over its far side.
 */
import type { Backdrop } from "./backdrop";

export const WELL_BACKDROPS = {
  "well-dry": {
    layers: {
      mid: [{ picture: "well-dry" }],
      near: [{ picture: "well-dry-lip" }],
    },
    ground: "painted",
  },
  "well-full": {
    layers: {
      mid: [{ picture: "well-full" }],
      near: [{ picture: "well-full-lip" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
