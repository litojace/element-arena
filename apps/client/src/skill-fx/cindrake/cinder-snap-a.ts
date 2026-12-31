import type { MoveFx } from "../move";
import { clawSwipe } from "./claw-swipe";
import { clawedBy } from "./clawed-by";

/** Cindrake · Cinder Snap: three flaming claw marks, side by side. */
export const cinderSnap: MoveFx = {
  cast: clawSwipe(300, [
    { out: 1, arc: 0.96, wide: 50, late: 0 },
    { out: 0.71, arc: 0.78, wide: 34, late: 0.05 },
    { out: 0.47, arc: 0.6, wide: 22, late: 0.1 },
  ]),
  hit: clawedBy,
};
