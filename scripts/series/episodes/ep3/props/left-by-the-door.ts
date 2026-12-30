/** What shot 30 leaves on the floor before Coilemur's door, and what still lies
 *  there from shot 33 until the lights are out. */
import type { Picture } from "../../../engine/paint";
import type { Place } from "../../ep2/kitchen/lens";
import { shadowUnder, upright, type Thing } from "../roof/placed-art";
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
/** From the middle of a mug's handle down to its foot, in heights. */
const MUG_FOOT = 0.116;

export const mugAt =
  (mug: Picture, at: Place): Thing =>
  (lens) => [
    shadowUnder(lens, { ...at, x: at.x + 0.14 }, [30, 14]),
    upright(lens, mug, { at: { ...at, up: at.up + MUG_FOOT } }),
  ];
export const leftByTheDoor = (mug: Picture): Thing[] => [
  hotCoals(COALS, { out: true }),
  mugAt(mug, MUG_LIES),
];
