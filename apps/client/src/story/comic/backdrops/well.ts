/**
 * Pillarfoot's well from over its rim, dry and brimming
 * (scenery/paint/well.ts). Its near piece is in front of whoever sits at
 * the bottom of it (its lip) or stands behind it (the well).
 */
import type { Backdrop } from "./backdrop";

export const WELL_BACKDROPS = {
  "well-dry": {
    layers: {
      mid: [{ picture: "well-dry" }],
      near: [{ picture: "well-dry-lip" }],
    },
    ground: "painted",
    light: "dim",
  },
  "well-full": {
    layers: {
      mid: [{ picture: "well-full" }],
      near: [{ picture: "well-full-lip" }],
    },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
