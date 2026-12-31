/**
 * The rope bridge on from Pillow Port at dusk (scripts/comic-blender/
 * heights_port/crossing.py), which two of chapter 4's comics stop at: with Zest's
 * dream across it, and clear again. Zest sleeps by the lamp all the while.
 */
import { HEIGHTS_GROUND } from "../backdrops/dozy-heights-ground";
import type { ComicActor, ComicPanel } from "../comic-types";

export const atTheCrossing = {
  backdrop: "heights-crossing",
  width: 1,
} as const satisfies Partial<ComicPanel>;

export const zestAsleep: ComicActor = {
  who: "zest",
  pose: "idle",
  asleep: true,
  layer: "mid",
  // Nodded off by the lamp, on its feet.
  tilt: 9,
  spot: { x: 29.4, bottom: HEIGHTS_GROUND.crossing, height: 10.5 },
};
