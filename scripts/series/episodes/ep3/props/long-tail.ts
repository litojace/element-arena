/**
 * Coilemur's tail as it is from shot 13 on: on the side turned to us, out from
 * behind its left hip and up beside its head, higher than its ears. What it has
 * caught hangs near its root, and its outer half stays free: there one sees it
 * turn, and there somebody sticks (the council's second sheet, "The tail").
 */
import type { Actor } from "../cast/roof-actors";
import { coilTail, stuckOn, type CoilTail } from "./coil-tail";
import type { Stuck } from "./coil-tail";
import type { RoofThings } from "./roof-things";

/** Curious: up beside its head, its tip curled over its ear. */
export const CURIOUS: CoilTail = {
  spine: [
    [0, 0, 8],
    [-42, 5, 10.4],
    [-76, -8, 12],
    [-91, -44, 13],
    [-93, -92, 13.6],
    [-93, -142, 13.8],
    [-84, -188, 13.8],
    [-58, -210, 13.4],
    [-34, -197, 13],
  ],
  turns: 15,
};
/** All of it still behind its back, as it comes out of a door first. */
export const COMES_AFTER: CoilTail = {
  ...CURIOUS,
  spine: CURIOUS.spine.map(
    ([, , half], i) => [-3 * i, -4 * i, half * 0.7] as const,
  ),
};
/** Seen from behind: what was to the left is to the right. */
export const mirrored = (tail: CoilTail): CoilTail => ({
  ...tail,
  spine: tail.spine.map(([x, y, half]) => [-x, y, half] as const),
});

/** On Coilemur as we see it from the front. The tail grows out of its back: all
 *  of it is behind the body, the head and the ears. What came to it came from
 *  behind, so it hangs on the far side and the tail lies across it. (From
 *  behind, both are the nearest to us: shot 15.) */
export const withLongTail = (
  tail: CoilTail,
  stuck: readonly Stuck[] = [],
): Pick<Actor, "without" | "behind"> => ({
  without: ["tail"],
  // (What came last is the farthest from us here.)
  behind: [stuckOn(tail, [...stuck].reverse()), coilTail(tail)],
});

/** What shot 15 brings it, in that order, and where it stays from then on:
 *  across the tail, so that each still shows past it from the front. */
const CAUGHT = [
  { thing: "spoon", along: 0.52, off: [-16, 0], turn: -104 },
  { thing: "umbrella", along: 0.38, off: [-24, 0], turn: -64 },
  { thing: "bucket", along: 0.2, off: [-26, -36], turn: -10 },
] as const;
export type Caught = (typeof CAUGHT)[number]["thing"];
export const caughtOn = (
  metal: RoofThings["metal"],
  which: (thing: Caught) => boolean = () => true,
): Stuck[] =>
  CAUGHT.filter(({ thing }) => which(thing)).map(({ thing, ...it }) => ({
    ...it,
    art: metal[thing],
  }));
/** The same seen from behind. */
export const caughtBehind = (all: readonly Stuck[]): Stuck[] =>
  all.map(({ off: [right, down] = [0, 0], ...it }) => ({
    ...it,
    off: [-right, down],
    turn: -it.turn,
  }));
