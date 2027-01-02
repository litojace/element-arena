/**
 * Coilemur's tail as it pulls, from shot 18 on: along the floor, and then up like
 * the cold open's post (coil-tail.ts). Straight while it calls; once it has
 * somebody, its tip curls over above their head, so that one always sees what
 * holds them.
 */
import type { CoilTail, Stuck } from "./coil-tail";
import { mix } from "../../../engine/time";
import { CAUGHT, type Caught } from "./long-tail";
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
/** As it calls, its upright half stands further off than it did: the umbrella
 *  is so much further along, clear of the floor. */
const UMBRELLA_ALONG = 0.47,
  /** And all of them go so far up on their way round, in art units. */
  LIFTED = 16;
/** On its way there from where shot 15 brought it: `round` of the way. */
function sentRound(thing: keyof typeof HELD, round: number) {
  const to = HELD[thing],
    from = CAUGHT.map((it) =>
      it.thing === "umbrella" ? { ...it, along: UMBRELLA_ALONG } : it,
    ).find((it) => it.thing === thing);
  if (!from || round >= 1) return to;
  return {
    along: mix(from.along, to.along, round),
    off: [
      mix(from.off[0], to.off[0], round),
      mix(from.off[1], to.off[1], round) - LIFTED * Math.sin(Math.PI * round),
    ] as const,
    turn: mix(from.turn, to.turn, round),
  };
}
/** `round`: how far the tail's spin has carried them from its one side to the
 *  other, 0 to 1. */
export const heldOn = (
  metal: RoofThings["metal"],
  { bell = true, round = 1 } = {},
): Stuck[] =>
  (Object.keys(HELD) as (keyof typeof HELD)[])
    .filter((thing) => bell || thing !== "bell")
    .map((thing) => ({ ...sentRound(thing, round), art: metal[thing] }));
/** Where the bell ends up. */
export const BELL_ON_IT = HELD.bell;
