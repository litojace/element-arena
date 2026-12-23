/**
 * Halcyra's polishing cloth in chapter 5 (the Shade's bench, the dusk):
 * where it is while it works, and while it rests.
 */
import type { ThingInHand } from "../comic-types";

/** At work: folded over the beak, hanging down both its sides. */
export const CLOTH_ON_BEAK: ThingInHand = {
  picture: "polish-cloth",
  x: 29,
  up: 10,
  width: 18,
};
/** Put down for a word: its pinch is under the near wing. */
export const CLOTH_IN_WING: ThingInHand = {
  picture: "polish-cloth",
  x: 7,
  up: -8,
  width: 18,
  tilt: -25,
  tucked: true,
};
