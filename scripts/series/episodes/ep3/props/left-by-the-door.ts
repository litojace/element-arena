/** What shot 30 leaves on the floor before Coilemur's door, and what still lies
 *  there from shot 33 until the lights are out. */
import type { Thing } from "../roof/placed-art";
import { hotCoals, type Coal } from "./hot-coals";
import { towelLetGo } from "./towel-let-go";

/** Under Coilemur's feet and before them. */
export const COALS: readonly Coal[] = [
  { x: 6.9, y: -0.32, up: 0, size: 8 },
  { x: 7.13, y: -0.1, up: 0, size: 9.5 },
  { x: 7.42, y: -0.28, up: 0, size: 8.5 },
  { x: 7.6, y: -0.02, up: 0, size: 9 },
  { x: 7.8, y: 0.2, up: 0, size: 7 },
  { x: 6.88, y: 0.18, up: 0, size: 7 },
];
/** Where the towel comes down, and how it is turned there. */
export const TOWEL_LIES = {
  at: { x: 6.12, y: -0.12, up: 0 },
  turn: 6,
} as const;
export const leftByTheDoor = (): Thing[] => [
  hotCoals(COALS, { out: true }),
  towelLetGo(TOWEL_LIES.at, TOWEL_LIES.turn, 1),
];
