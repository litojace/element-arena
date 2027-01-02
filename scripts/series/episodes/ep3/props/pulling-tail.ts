/**
 * Coilemur's tail as it pulls, from shot 18 on: along the floor, and then up like
 * the cold open's post (coil-tail.ts). Straight while it calls; once it has
 * somebody, its tip curls over above their head, so that one always sees what
 * holds them.
 */
import type { CoilTail, Stuck } from "./coil-tail";
import type { Caught } from "./long-tail";
import type { RoofThings } from "./roof-things";

const ON_THE_FLOOR = [
  [0, 0, 8],
  [-44, 5, 10.4],
  [-100, 3, 12],
] as const;
const LIES = ON_THE_FLOOR.length;
/** How far its upright half is from its root, in its own units. */
export const UPRIGHT = 176;
/** Straight up toward whoever it calls. */
export const CALLS: CoilTail = {
  spine: [
    ...ON_THE_FLOOR,
    [-146, -4, 13],
    [-170, -42, 13.6],
    [-176, -105, 13.8],
    [-180, -170, 13.8],
    [-186, -232, 13.6],
    [-194, -290, 13],
  ],
  ...{ turns: 21, lies: LIES },
};
/** Holding somebody: curled over above them. */
export const HOLDS: CoilTail = {
  spine: [
    ...ON_THE_FLOOR,
    [-146, -4, 13],
    [-171, -42, 13.6],
    [-177, -115, 13.8],
    [-178, -195, 13.8],
    [-160, -268, 13.6],
    [-118, -280, 13],
  ],
  ...{ turns: 21, lies: LIES },
};

/** Where what it has hangs now that it is long: between its owner and whoever
 *  sticks there, all behind it. */
export const HELD = {
  bucket: { along: 0.2, off: [4, -50], turn: 8 },
  umbrella: { along: 0.3, off: [6, -52], turn: 12 },
  spoon: { along: 0.52, off: [26, -4], turn: 78 },
  bell: { along: 0.86, off: [20, 4], turn: 14 },
} as const satisfies Record<Caught | "bell", Omit<Stuck, "art">>;
export const heldOn = (
  metal: RoofThings["metal"],
  { bell = true } = {},
): Stuck[] =>
  (Object.keys(HELD) as (keyof typeof HELD)[])
    .filter((thing) => bell || thing !== "bell")
    .map((thing) => ({ ...HELD[thing], art: metal[thing] }));
/** Where the bell ends up. */
export const BELL_ON_IT = HELD.bell;
