/**
 * The camp's far side, the Spire on the horizon (scripts/comic-blender/spire_view).
 *
 * The cast stands at 13 to 15, a second row at 21, this side of the fence.
 */
import type { Backdrop, Floor } from "./backdrop";
import { LOW_LEFT } from "./ground-lights";

/** Up to the fence. */
const FLOOR: Floor = { eye: 44, wall: 22 };

export const SPIRE_VIEW_BACKDROPS = {
  "spire-view": {
    layers: { mid: [{ picture: "spire-view" }] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
} satisfies Record<string, Backdrop>;
