/**
 * Pillarfoot's well from over its rim, dry and brimming
 * (scenery/paint/well.ts). Its near piece is the well itself, in front of
 * whoever stands behind it and leans over. And the well
 * at dusk, seen from the road (scenery/paint/dusk-well.ts).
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
    light: "late",
  },
  "well-night": {
    layers: {
      mid: [{ picture: "well-night" }],
      near: [{ picture: "well-night-lip" }],
    },
    ground: "painted",
    light: "moon",
  },
  "dusk-well": {
    layers: { mid: [{ picture: "dusk-well" }] },
    ground: "painted",
    light: "late",
  },
} satisfies Record<string, Backdrop>;
