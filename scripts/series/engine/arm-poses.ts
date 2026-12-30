/**
 * The few ways the cast holds its arms (engine/skeleton.ts has the bones).
 * Every shot takes one of these, or is on its way between two. The arms are
 * short: none reaches a face, a chin or the top of a head, so what a paw can't
 * say is said with the face, the ears, the tail or the whole body.
 */
import type { Point } from "./perspective";
import type { ArmPart, ArmPose } from "./arms";
import type { Armed } from "./resting";
import { between, type Bones } from "./skeleton";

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
  hangs: { upper: 30, fore: 10 },
  /** Both paws on the belly, a gap between them. */
  belly: { upper: 36, fore: -50 },
  /** Round a chestnut before the belly: both paws a little over its sides. */
  nut: { upper: 29, fore: -57 },
  /** On the thigh of one who sits: its toes' marks are under the arm. */
  lap: { upper: 40, fore: -30 },
  /** One paw on the hip. */
  hip: { upper: 66, fore: -46 },
  /** Down on the lid of a box it stands behind. */
  lid: { upper: 60, fore: 8 },
  /** Out to its side: an offer, a point. */
  out: { upper: 72, fore: 88 },
  /** The same with something on the open paw, held up a little. */
  offers: { upper: 60, fore: 90 },
  /** Up beside the head, clear of it: a wave, a cheer, two clean paws. */
  up: { upper: 62, fore: 128 },
  /** Both paws held out low at its sides, no higher than they must be. */
  shows: { upper: 38, fore: 64 },
  /** One paw up before its own shoulder, open: a small "who, me?". */
  shrugs: { upper: 40, fore: 138 },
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
  holds: { upper: 4, fore: 71 },
  /** The far one there, all of it behind the bag. */
  farHolds: { upper: 4, fore: 50 },
  /** Straight at something, a little below the shoulder. */
  points: { upper: 62, fore: 86 },
  /** Something on the open paw, held out before it, up a little. */
  offers: { upper: 46, fore: 84 },
  /** A rap on a box's side, below its own chin. */
  raps: { upper: 58, fore: 94 },
  /** Both out at something, or for balance: the far one higher, so that the
   *  claws are clear of each other. */
  reaches: { upper: 34, fore: 68 },
  farReaches: { upper: 66, fore: 104 },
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
    belly: { upper: 50, fore: -35 },
    lap: { upper: 50, fore: -35 },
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
/** Cindrake's, as the game has it: elbows out, from shoulders that slope; from
 *  the side the elbow further back, the bracer over the belly's edge. */
const SLOPED: Poses = {
  front: { ...FRONT, hangs: { upper: 50, fore: 3 } },
  side: { ...SIDE, hangs: { upper: -22, fore: 48 } },
};
const SHARED: Poses = { front: FRONT, side: SIDE };
const POSES: Record<Armed, Poses> = {
  voltkit: SHARED,
  pyranda: SHARED,
  mossloth: CLAWED,
  cindrake: SLOPED,
  coilemur: SHARED,
};
/** Those of one champion. */
export const posesOf = (who: Armed): Poses => POSES[who];

export const arm = (part: ArmPart, bones: Bones): ArmPose => ({
  ...{ arm: part, bones },
});
export const both = (left: Bones, right = left): ArmPose[] => [
  arm("armL", left),
  arm("armR", right),
];
/** Both on the way from one pair to another. */
export const turning = (
  from: readonly ArmPose[],
  to: readonly ArmPose[],
  k: number,
): ArmPose[] =>
  from.map((it, i) => {
    const [a, b] = [it.bones, to[i].bones];
    if (!a || !b || it.arm !== to[i].arm)
      throw new Error(`turning: no bones to turn in ${it.arm}, ${to[i].arm}`);
    return { ...it, bones: between(a, b, k) };
  });
/** One behind a box: from its lid's far edge down (props/box-panels.ts,
 *  `farEdge`) the paws lie over it. */
export const onLid = (pose: ArmPose, farEdge: readonly Point[]): ArmPose => ({
  ...{ ...pose, overEdge: farEdge },
});
/** Its paw on one spot of the place; less than 1 is on the way there. */
export const resting = (pose: ArmPose, on: Point, much = 1): ArmPose => ({
  ...{ ...pose, rests: { on, much } },
});
/** On its way, from the side: the near arm goes with the far leg, and the other
 *  way round. `swing` is a gait's (engine/gait.ts), or as much of it. */
export function strides(who: Armed, swing: number): ArmPose[] {
  const { side } = posesOf(who),
    k = 0.5 + 0.5 * swing;
  return both(
    between(side.farBehind, side.farAhead, k),
    between(side.ahead, side.behind, k),
  );
}
/** At rest: beside the body, on the lap so far as it `sits`, or round what it
 *  hugs. */
export function atRest(
  who: Armed,
  is: {
    fromUs: boolean;
    sits?: number;
    hugs?: boolean;
    /** A chestnut before its belly: the one Pyranda has in the game. */
    nut?: boolean;
  },
): ArmPose[] {
  const { front, side } = posesOf(who),
    { sits = 0 } = is;
  if (is.fromUs) {
    if (is.hugs) return both(front.belly);
    if (is.nut) return both(front.nut);
    return both(between(front.hangs, front.lap, sits));
  }
  if (is.hugs) return both(side.farHolds, side.holds);
  return both(
    between(side.farHangs, side.farLap, sits),
    between(side.hangs, side.lap, sits),
  );
}
