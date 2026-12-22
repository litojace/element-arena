/**
 * The rope bridge on from Pillow Port at dusk (scenery/paint/
 * heights-crossing.ts), which two of chapter 4's comics stop at: with Zest's
 * dream across it, and clear again. Zest sleeps by the lamp all the while.
 */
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
  tilt: 80,
  spot: { x: 29, bottom: 18.6, height: 8 },
};
