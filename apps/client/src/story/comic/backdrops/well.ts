/**
 * Pillarfoot's well from over its rim, dry and brimming
 * (scripts/comic-blender/well). Its near piece is the well itself, in front of
 * whoever stands behind it and leans over. And the well
 * at dusk, seen from the road (scripts/comic-blender/dusk_well).
 *
 * By day it is seen from above: whoever leans over the rim stands behind it,
 * feet hidden, at 30 and up. At dusk the cast stands on the road, at 15 to
 * 17.
 */
import type { Backdrop, Floor } from "./backdrop";
import { LOW_LEFT } from "./ground-lights";

/** The dusk road, up to the water that runs along its far side. */
const FLOOR: Floor = { eye: 44, wall: 18 };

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
    shadows: LOW_LEFT,
    floor: FLOOR,
    light: "late",
  },
} satisfies Record<string, Backdrop>;
