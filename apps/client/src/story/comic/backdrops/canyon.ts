/**
 * Inside Echo Canyon, the Coliseum at its end (scripts/comic-blender/canyon).
 *
 * The cast stands at 12 to 17, among low stones.
 */
import type { Backdrop, Floor } from "./backdrop";
import { LOW_LEFT } from "./ground-lights";

/** Between the nearest walls' feet; the way goes on to 41 between them. */
const FLOOR: Floor = { eye: 44, wall: 26 };

export const CANYON_BACKDROPS = {
  canyon: {
    layers: { mid: [{ picture: "canyon-deep" }] },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: FLOOR,
  },
} satisfies Record<string, Backdrop>;
