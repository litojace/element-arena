import type { MoveFx } from "../move";
import { clawSwipe } from "./claw-swipe";
import { clawedBy } from "./clawed-by";

/** Cindrake · Cinder Snap: one wide flaming crescent, two short claw marks inside it. */
export const cinderSnap: MoveFx = {
  cast: clawSwipe(260, [
    { out: 1, arc: 0.9, wide: 44, late: 0 },
    { out: 0.72, arc: 0.44, wide: 17, late: 0.05 },
    { out: 0.52, arc: 0.36, wide: 13, late: 0.1 },
  ]),
  hit: clawedBy,
};
