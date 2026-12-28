/**
 * The few ways the cast holds its arms (engine/skeleton.ts has the bones).
 * Every shot takes one of these, or is on its way between two. The arms are
 * short: none reaches a face, a chin or the top of a head, so what a paw can't
 * say is said with the face, the ears, the tail or the whole body.
 */
import type { Armed } from "./resting";
import type { Bones } from "./skeleton";

/** The chestnut on that open paw, as big as it is offered. */
export const OFFERED_NUT = {
  big: 1.6,
  sunk: 0.42,
  out: -5,
  before: true,
} as const;

/** Seen from the front: both the same, each on its own side. */
export const FRONT = {
  /** Beside the body, as the game has them. */
  hangs: { upper: 45, fore: 5 },
  /** Both paws on the belly, a gap between them. */
  belly: { upper: 34, fore: -64 },
  /** Round a chestnut before the belly: both paws a little over its sides. */
  nut: { upper: 28, fore: -66 },
  /** On the thigh of one who sits: its toes' marks are under the arm. */
  lap: { upper: 40, fore: -30 },
  /** One paw on the hip. */
  hip: { upper: 66, fore: -46 },
  /** Down on the lid of a box it stands behind. */
  lid: { upper: 62, fore: -20 },
  /** Out to its side: an offer, a point. */
  out: { upper: 72, fore: 88 },
  /** The same with something on the open paw, held up a little. */
  offers: { upper: 60, fore: 90 },
  /** Up beside the head, clear of it: a wave, a cheer, two clean paws. */
  up: { upper: 62, fore: 128 },
  /** A box on its head: both out for balance, none reaches it. */
  balances: { upper: 74, fore: 112 },
  /** Startled: both flung out. */
  startled: { upper: 84, fore: 106 },
} as const satisfies Record<string, Bones>;

/** Seen from the side. */
export const SIDE = {
  /** The elbow a little behind, the paw before it, as the game has it. */
  hangs: { upper: -12, fore: 32 },
  /** The far one at rest: its paw shows before the belly. */
  farHangs: { upper: 55, fore: 28 },
  /** On the lap of one who sits. */
  lap: { upper: -10, fore: 46 },
  /** The far one there: behind its body and its legs. */
  farLap: { upper: -14, fore: 74 },
  /** Round a bag or a box it holds against its body. */
  holds: { upper: 4, fore: 80 },
  /** The far one there, all of it behind the bag. */
  farHolds: { upper: 4, fore: 50 },
  /** Straight at something, a little below the shoulder. */
  points: { upper: 62, fore: 86 },
  /** A rap on a box's side, below its own chin. */
  raps: { upper: 58, fore: 94 },
  /** The two ends of a step's swing. */
  ahead: { upper: 18, fore: 52 },
  /** The far one's: its whole paw past the chest. */
  farAhead: { upper: 40, fore: 70 },
  behind: { upper: -34, fore: 4 },
  /** The far one's: out of sight behind the body. */
  farBehind: { upper: -34, fore: 40 },
  /** Elbows back, running. */
  runs: { upper: -30, fore: 50 },
} as const satisfies Record<string, Bones>;

interface Poses {
  front: Record<keyof typeof FRONT, Bones>;
  side: Record<keyof typeof SIDE, Bones>;
}
/** Mossloth's own, where its long claws need room: clear of each other on the
 *  belly, and off the ground. */
const CLAWED: Poses = {
  front: {
    ...FRONT,
    belly: { upper: 56, fore: -40 },
    lap: { upper: 56, fore: -40 },
  },
  side: {
    ...SIDE,
    hangs: { upper: -12, fore: 44 },
    farHangs: { upper: 48, fore: 34 },
    behind: { upper: -34, fore: 18 },
    lap: { upper: -10, fore: 68 },
    farHolds: { upper: -20, fore: 60 },
  },
};
/** Those of one champion. */
export const posesOf = (who: Armed): Poses =>
  who === "mossloth" ? CLAWED : { front: FRONT, side: SIDE };
