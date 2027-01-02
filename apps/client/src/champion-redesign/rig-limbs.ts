import type { Facing } from "../animation/controller";
import { unframed } from "./frame";
import { isLateral, type Redesign } from "./registry";

/** What the rig's image of an arm lets a pose change. */
interface Limb {
  x: number;
  rotation: number;
  scaleY: number;
}
type Arms = Record<"armL" | "armR", Limb>;

/** The game's arm pose, turned into what this design's limbs do with it. */
export function swingLimbs(
  { limbSwing, propArm }: Redesign,
  { armL, armR }: Arms,
  dir: Facing,
  {
    casting,
    acting = false,
    lean,
    fallen,
  }: {
    casting: boolean;
    /** It greets or celebrates (animation/champion-moves.ts). */
    acting?: boolean;
    /** How far the whole body leans forward in profile (radians). */
    lean: number;
    /** How far a fainting body has tipped over (radians; 0: it stands). */
    fallen: number;
  },
) {
  if (!limbSwing) return;
  const lateral = isLateral(dir);
  const raise = (lifted: number) =>
    acting && lateral ? { raise: lifted } : undefined;
  armL.rotation = limbSwing(armL.rotation, {
    up: 1,
    casting,
    lateral,
    ...raise(armL.rotation),
  });
  armR.rotation = limbSwing(armR.rotation, {
    up: lateral ? 1 : -1,
    casting,
    lateral,
    ...raise(-armR.rotation),
  });
  if (lateral && propArm?.sideRange) {
    // The near arm swings back with a positive turn, and the prop in front of
    // the body comes down. A strike points it at the target and a dash keeps
    // it off the ground, whatever the body leans; a limp arm goes down, as far
    // again as the body tips it up.
    if (casting) {
      armR.rotation = -(propArm.sideStrike ?? 0) - lean;
      return;
    }
    const [up, down] = propArm.sideRange;
    const turn = fallen ? Math.abs(armR.rotation) : armR.rotation;
    const most = turn > 0 ? down : up;
    const level = fallen || -Math.max(0, lean);
    armR.rotation = most * Math.tanh(turn / most) + level;
  }
}

/**
 * How far a paw that holds something up beside the head swings (radians): less
 * in profile, where a strike would lift it in front of the face.
 */
export const HELD_UP_SWING = { front: 0.22, side: 0.1 } as const;
/** How far an ear that comes out of a hat leans: its root stays on the skull. */
const EAR_IN_HAT_SWING = 0.04;
const within = (most: number, turn: number) => most * Math.tanh(turn / most);
/** It keeps what it holds up, whatever the pose does with that arm. */
export function keepLow(arm: Pick<Limb, "rotation">, dir: Facing) {
  arm.rotation = within(
    HELD_UP_SWING[isLateral(dir) ? "side" : "front"],
    arm.rotation,
  );
}
/** A hat holds the ears that come out of it, before they lean with the head. */
export function holdInHat(ears: Pick<Limb, "rotation">) {
  ears.rotation = within(EAR_IN_HAT_SWING, ears.rotation);
}

/** Where a raised arm begins to reach, and where it reaches fully (radians). */
const REACH_FROM = 0.4,
  REACH_FULL = 1.5;
/**
 * Where the drawing of a raised arm takes over, and where it gives way again
 * (radians): apart, so an arm that hovers there doesn't flicker.
 */
export const RAISED_AT = 0.62;
export const LOWERED_AT = 0.46;
/**
 * Its length as it takes over, where the paw is where the resting arm's was,
 * and raised all the way: from the front as long as the arm at rest is along
 * its bend, so the paw shows beside the cheek
 * (tests/unit/raised-shoulder.test.ts).
 */
const RAISED_FROM = 0.84,
  RAISED_TO = { front: 1.12, side: 1 };
/** Which arms show the drawing made for being raised. */
export type RaisedArms = Record<"armL" | "armR", boolean>;

/**
 * A short arm that is raised reaches out past the big head: its shoulder
 * slides toward the body's edge and it grows to its full length. At rest it
 * is as it was drawn. `drawn` says which arms have a raised drawing here (a
 * skin may leave one out), and `still` is an arm that holds something. Answers
 * which arms are now raised.
 */
export function reachLimbs(
  {
    armReach,
    raisedAsResting,
    raisedAt = RAISED_AT,
    raisedGrows = RAISED_TO.front,
  }: Redesign,
  arms: Arms,
  dir: Facing,
  was: RaisedArms,
  { drawn, still }: { drawn: RaisedArms; still?: "armR" },
): RaisedArms {
  const now: RaisedArms = { armL: false, armR: false };
  if (!armReach) return now;
  const lateral = isLateral(dir);
  for (const [name, out] of [
    ["armL", -1],
    ["armR", 1],
  ] as const) {
    if (still === name) continue;
    const limb = arms[name];
    const turn = lateral ? Math.abs(limb.rotation) : -out * limb.rotation;
    const k = Math.min(
      1,
      Math.max(0, (turn - REACH_FROM) / (REACH_FULL - REACH_FROM)),
    );
    const eased = k * k * (3 - 2 * k);
    now[name] =
      drawn[name] && turn > raisedAt - (was[name] ? RAISED_AT - LOWERED_AT : 0);
    if (!lateral) limb.x += out * armReach.slide * eased;
    limb.scaleY *=
      now[name] && !raisedAsResting
        ? RAISED_FROM +
          ((lateral ? RAISED_TO.side : raisedGrows) - RAISED_FROM) * eased
        : 1 + (armReach.length - 1) * eased;
  }
  return now;
}

/** From the shoulder to the palm of the shared raised arm, which hangs straight
 *  down (raised-arm.ts). */
const RAISED_PALM = 27.4;
/** A shoulder, and its paw from there: how far out and down. */
export interface PawsFrom {
  shoulder: readonly [x: number, y: number];
  rest: readonly [out: number, down: number];
  raised: readonly [out: number, down: number];
}
/**
 * Where the paw of a free arm is from the front, in its resting drawing and in
 * its raised one, on the viewer's right (the body's own art units).
 */
export function pawsFrom({
  armSeat,
  freePaw,
  castHand,
  pivots,
  raisedLonger = 0,
  raisedAsResting,
}: Redesign): PawsFrom | null {
  const shoulder = pivots?.down?.armR,
    seat = armSeat?.down,
    // The right paw of one without a seat holds something: the left is free.
    free = freePaw && unframed(freePaw.down),
    rest = seat
      ? unframed(seat.rest)
      : free
        ? ([200 - free[0], free[1]] as const)
        : castHand?.down.at;
  if (!shoulder || !rest) return null;
  const from = ([x, y]: readonly [number, number]) =>
    [x - shoulder[0], y - shoulder[1]] as const;
  return {
    shoulder,
    rest: from(rest),
    raised: raisedAsResting
      ? from(rest)
      : seat
        ? from(unframed(seat.raised))
        : [0, RAISED_PALM + raisedLonger],
  };
}

/** By this turn the raised drawing is wholly itself. */
const RAISED_FULLY = 1.5;
/**
 * The raised drawing hangs straight down from the shoulder, and a paw at rest
 * hangs out to the side: without this it would jump in over the belly as the
 * drawings change over, and what it hugs with it. It starts where the resting
 * paw was and straightens as it rises. Paws folded on the belly are out of
 * sight from behind, and are not met there. `out` is the arm's side, 1 for
 * armR. Answers how far this turned it.
 */
export function meetRestingPaw(
  design: Redesign,
  arm: Limb,
  dir: Facing,
  out: 1 | -1,
  /** The size the arm is drawn at. */
  size: number,
): number {
  const meets =
      design.armsUnder === true || (design.hugsHeld && dir === "down"),
    paws = meets && pawsFrom(design);
  if (!paws) return 0;
  const { rest, raised } = paws;
  const left =
    1 -
    Math.min(
      1,
      Math.max(
        0,
        (-out * arm.rotation - RAISED_AT) / (RAISED_FULLY - RAISED_AT),
      ),
    );
  const turn =
    -out *
    (Math.atan2(rest[0], rest[1]) - Math.atan2(raised[0], raised[1])) *
    left;
  arm.rotation += turn;
  const met = (size * Math.hypot(...rest)) / Math.hypot(...raised);
  arm.scaleY += (met - arm.scaleY) * left;
  return turn;
}

/** The turn of a hanging arm that strikes: there its shoulder is all the way out. */
const STRUCK = 0.95;
/**
 * The near arm strikes from under a ruff or a scarf in profile: its shoulder,
 * which the cloth hides, moves with it (Redesign.strikeOut).
 */
export function strikeOutOf(
  { strikeOut }: Redesign,
  arm: { x: number; y: number; rotation: number },
  dir: Facing,
) {
  if (!strikeOut || !isLateral(dir)) return;
  const k = Math.min(
      1,
      Math.max(
        0,
        (Math.abs(arm.rotation) - REACH_FROM) / (STRUCK - REACH_FROM),
      ),
    ),
    eased = k * k * (3 - 2 * k),
    [forward, down] = strikeOut;
  arm.x += (dir === "left" ? -1 : 1) * forward * eased;
  arm.y += down * eased;
}

/**
 * What lies on the near shoulder (Redesign.shoulderPiece) goes where the
 * shoulder goes and gives a little as the arm turns, never swinging with it.
 */
export function lieOnShoulder(
  { shoulderPiece }: Redesign,
  piece: { x: number; y: number; rotation: number } | undefined,
  arm: { x: number; y: number; rotation: number },
  dir: Facing,
) {
  // From the front and from behind it lies on the torso, which the arm leaves.
  if (!shoulderPiece || !piece || !isLateral(dir)) return;
  piece.x = arm.x;
  piece.y = arm.y;
  piece.rotation = arm.rotation * shoulderPiece.share;
}

/** A crest rooted behind the head stretches only while its roots stay there. */
export function rootCrest(
  { crestStretch }: Redesign,
  crest: Pick<Limb, "scaleY">,
  /** Its height at rest. */
  still: number,
) {
  if (crestStretch) crest.scaleY = Math.min(still * crestStretch, crest.scaleY);
}

/** A tail swings down only as far as the floor, and up as far as its end shows. */
export function settleTail(
  { tailDrop, tailLift }: Redesign,
  tail: Pick<Limb, "rotation">,
  dir: Facing,
) {
  // Facing right and from behind the tail is on the other side: down is the
  // other way.
  const down = dir === "right" || dir === "up" ? -1 : 1;
  const turn = tail.rotation * down,
    most = turn > 0 ? tailDrop : tailLift;
  if (most) tail.rotation = most * Math.tanh(tail.rotation / most);
}

/** How far what is on the scarf layer may turn on the body (radians). */
const SEWN_SWING = 0.07;
/**
 * The scarf layer swings freely, but what a champion has on it fits its neck (a
 * ruff, a towel, a kerchief), as a costume's cape, pack or collar fits its
 * back: each only gives a little.
 */
export function sewOn(scarf: Pick<Limb, "rotation">) {
  scarf.rotation = SEWN_SWING * Math.tanh(scarf.rotation / SEWN_SWING);
}
/** How far a flap over a tail's root is nudged (radians), and how late. */
const FLAP_SWING = 0.045;
const FLAP_LAG = 0.16;
/** What it hangs from, under its layer's pivot (rig pixels): the belt. */
const FLAP_HINGE = 12;
/**
 * The flap a costume hangs over the root of a tail: the tail nudges it a few
 * degrees as it swings under it, and a moment later. It never turns with the
 * tail. `was`: its turn in the last frame; the new one comes back.
 */
export function nudgeFlap(
  flap: Pick<Limb, "x" | "rotation"> & { y: number },
  tail: Pick<Limb, "rotation">,
  was: number,
  /** Seconds since then; none, and it hangs still. */
  dt: number,
) {
  const asked = FLAP_SWING * Math.tanh((tail.rotation * 0.35) / FLAP_SWING),
    turn = dt > 0 ? was + (asked - was) * (1 - Math.exp(-dt / FLAP_LAG)) : was;
  flap.rotation += turn;
  flap.x += FLAP_HINGE * Math.sin(turn);
  flap.y += FLAP_HINGE * (1 - Math.cos(turn));
  return turn;
}
/**
 * Side on, a shell hangs off the back of who wears it. Alone on the court
 * (Shell Up) it stands where its wearer stood, on the same foot.
 * `joint` is where its image rests in the rig, half the size of the art.
 */
export function standAlone(
  { tuckedShell }: Redesign,
  shell: {
    x: number;
    y: number;
    scaleX: number;
    scaleY: number;
    setScale(x: number, y: number): unknown;
  },
  joint: { readonly x: number; readonly y: number },
  dir: Facing,
) {
  if (!tuckedShell || !isLateral(dir)) return;
  const {
      foot: [x, y],
      size,
    } = tuckedShell,
    // The foot from the joint, and from the middle of the champion.
    fromMiddle = (dir === "right" ? 100 - x : x - 100) / 2,
    along = fromMiddle - joint.x,
    down = (y - 130) / 2 - joint.y;
  shell.x -= fromMiddle + along * (size - 1);
  shell.y -= down * (size - 1);
  shell.setScale(shell.scaleX * size, shell.scaleY * size);
}
/** Wings open no wider than the design lets them (Redesign.wingSpread). */
export function foldWings(
  { wingSpread }: Redesign,
  wings: { scaleX: number },
  rest: number,
) {
  if (wingSpread) wings.scaleX = Math.min(wings.scaleX, rest * wingSpread);
}
