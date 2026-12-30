/** What shot 30 leaves on the floor before Coilemur's door, and what still lies
 *  there from shot 33 until the lights are out. */
import type { Picture } from "../../../engine/paint";
import type { Place } from "../../ep2/kitchen/lens";
import { resting } from "../roof/on-ground";
import type { Thing } from "../roof/placed-art";
import { hotCoals, type Coal } from "./hot-coals";

/** Under Coilemur's feet and before them. */
export const COALS: readonly Coal[] = [
  { x: 6.9, y: -0.32, up: 0, size: 8 },
  { x: 7.13, y: -0.1, up: 0, size: 9.5 },
  { x: 7.42, y: -0.28, up: 0, size: 8.5 },
  { x: 7.6, y: -0.02, up: 0, size: 9 },
  { x: 7.8, y: 0.2, up: 0, size: 7 },
  { x: 6.88, y: 0.18, up: 0, size: 7 },
];
/** Where the mug comes down. */
export const MUG_LIES: Place = { x: 6.45, y: -0.25, up: 0 };
/** On the floor, or `at.up` over it as it comes down. Its body is to the
 *  right of its handle, which is the middle of its drawing. */
export const mugAt =
  (mug: Picture, at: Place): Thing =>
  (lens) =>
    resting(lens, mug, {
      ...{ who: "mug", spot: at, lifted: at.up },
      ...{ shadow: [30, 14], aside: 0.14 },
    });
export const leftByTheDoor = (mug: Picture): Thing[] => [
  hotCoals(COALS, { out: true }),
  mugAt(mug, MUG_LIES),
];
