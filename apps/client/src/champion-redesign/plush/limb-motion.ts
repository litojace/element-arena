import type { Redesign } from "../registry";

export type Motion = Pick<
  Redesign,
  "limbSwing" | "armReach" | "strikeOut" | "tailDrop" | "raisedArms"
>;

/** The plush tails are fat and lie on the floor: they swing up from it. */
const LOW_TAIL = 0.07;
/**
 * Paws cross the belly less than long arms did, and raise to the side: past
 * `to` (radians) they rise by this share of the rest of the move.
 */
const RAISE = { to: 1.5, past: 0.55 };
/** The same beside a hood that hangs over the shoulder: lower, clear of it. */
const BESIDE_HOOD: typeof RAISE = { to: 0.8, past: 0.32 };
/** A turn outward (above 0) or in over the belly. */
const fromFront = (out: number, { to, past }: typeof RAISE) =>
  out < 0 ? out * 0.5 : out > to ? to + (out - to) * past : out;
/** A turn that eases toward `most` and never passes it. */
export const softly = (turn: number, most: number) =>
  most * Math.tanh(turn / most);
/** In profile a raised paw reaches forward; higher, the head would hide it. */
const FORWARD = 0.85;
/** The same under a head that hangs lower: the paw stays in sight on the chest. */
export const LOW_FORWARD = 0.42;
/** In profile a strike goes toward the target, never back past the body. */
const inProfile = (turn: number, casting: boolean, most: number) =>
  softly(casting ? -Math.abs(turn) : turn, most);
export const PAWS: Motion = {
  limbSwing(turn, { up, casting, lateral }) {
    if (lateral) return inProfile(turn, casting, FORWARD);
    return up * fromFront(turn * up, RAISE);
  },
  armReach: { slide: 4, length: 1.55 },
  tailDrop: LOW_TAIL,
};
/**
 * An arm with a raised drawing turns about one shoulder however it is held: it
 * never slides out of the body (the owner, 1 Jan).
 */
const FOLDED_REACH: Motion["armReach"] = { slide: 0, length: 1.55 };
/** How far a hanging arm swings in profile on a walk. */
const STROLL = 0.5;
/** Toward a target: all through a cast at least this far, and at most. */
const REACH = 0.95,
  STRIKE = 1.2;
/**
 * A hanging paw points at the target from a cast's start to its end. The
 * game's pose comes back to 0 on the way (a zone's slam, a wind-up): there it
 * would drop to the hip, where a folded paw was in front all the time.
 */
const strike = (turn: number) =>
  -(REACH + softly(Math.abs(turn), STRIKE - REACH));
/**
 * Side on, a move that lifts the arm brings a hanging paw up in front, and one
 * that draws it in brings it a little way there, before the belly.
 */
const acted = (raise: number) =>
  -softly(Math.abs(raise), raise > 0 ? STRIKE : STROLL);
/**
 * Arms that hang down at rest. A brace that folded the paws on the belly would
 * cross these low over the feet, so it lifts them out to the sides instead;
 * they are as long as they get.
 */
export const HANGING: Motion = {
  raisedArms: ["down", "left", "up"],
  limbSwing(turn, pose) {
    const { up, casting, lateral, raise } = pose;
    if (raise !== undefined) return acted(raise);
    if (lateral) return casting ? strike(turn) : softly(turn, STROLL);
    return PAWS.limbSwing!(casting ? up * Math.abs(turn) : turn, pose);
  },
  armReach: { slide: 0, length: 1.1 },
  tailDrop: LOW_TAIL,
};
/** A paw drawn in this far (radians) begins to be a guard, and is one. */
const GUARD = [0.55, 1] as const;
/** Of an arm drawn in by `turn` from the front: how much of a guard it is. */
const guarded = (turn: number) => {
  const [from, full] = GUARD,
    k = Math.min(1, Math.max(0, (turn - from) / (full - from)));
  return k * k * (3 - 2 * k);
};
/**
 * The same under a ruff or a scarf that hides the shoulder. Side on it hides a
 * guard before the chest as well, so that one is held out in front.
 */
export const HANGING_UNDER: Motion = {
  ...HANGING,
  strikeOut: [5.5, 4.5],
  limbSwing(turn, pose) {
    const swung = HANGING.limbSwing!(turn, pose);
    if (pose.raise === undefined) return swung;
    return swung + (-REACH - swung) * guarded(-pose.raise);
  },
};
/** How far an arm that holds something swings out from the front, and in: there
 *  the body it hangs beside would cover its paw. */
const HOLDS = { out: 0.16, in: 0.06 };
/** That arm: a strike that draws the other in lifts this one out as far. */
const holding = (out: number, casting: boolean) =>
  out < 0 && !casting
    ? softly(out, HOLDS.in)
    : softly(Math.abs(out), HOLDS.out);
/**
 * One arm hangs, on the viewer's left; the other holds something, and in
 * profile it is the one in front.
 */
export const ONE_HANGS: Motion = {
  ...PAWS,
  armReach: FOLDED_REACH,
  raisedArms: ["down", "up"],
  limbSwing(turn, pose) {
    const { up, casting, lateral } = pose;
    if (lateral) return PAWS.limbSwing!(turn, pose);
    return up < 0
      ? up * holding(up * turn, casting)
      : HANGING.limbSwing!(turn, pose);
  },
};
/** Paws under a head that sinks onto the chest in a cheer (LOW_FORWARD). */
export const LOW_PAWS: Motion = {
  ...PAWS,
  armReach: FOLDED_REACH,
  limbSwing: (turn, pose) =>
    pose.lateral && !pose.casting
      ? softly(turn, LOW_FORWARD)
      : PAWS.limbSwing!(turn, pose),
};
/**
 * Wide sleeves over a robe, under a hood whose hem hangs to the shoulders:
 * raised, one keeps its length and its place, and points out past the hood.
 */
export const WIDE_SLEEVES: Motion = {
  ...PAWS,
  armReach: { slide: 0, length: 1.1 },
  raisedArms: ["down", "up"],
  limbSwing: (turn, pose) =>
    pose.lateral
      ? PAWS.limbSwing!(turn, pose)
      : pose.up * fromFront(turn * pose.up, BESIDE_HOOD),
};
/** Folded wings: in profile a strike spreads them back, where paws reach. */
export const WINGS: Motion = {
  ...PAWS,
  limbSwing: (turn, pose) =>
    pose.lateral ? softly(turn, FORWARD) : PAWS.limbSwing!(turn, pose),
};
/** Limbs that already reach out at rest (fins, tentacles): they beat, no more. */
export const FLIPPERS: Motion = {
  limbSwing: (turn, { lateral }) => softly(turn, lateral ? 0.7 : 0.5),
  tailDrop: LOW_TAIL,
};
