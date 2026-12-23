import type { Redesign } from "../registry";

export type Motion = Pick<
  Redesign,
  "limbSwing" | "armReach" | "tailDrop" | "raisedArms"
>;

/** The plush tails are fat and lie on the floor: they swing up from it. */
const LOW_TAIL = 0.07;
/** Paws: they cross the belly less than long arms did, and raise to the side. */
const RAISE = 1.5;
/** A turn that eases toward `most` and never passes it. */
export const softly = (turn: number, most: number) =>
  most * Math.tanh(turn / most);
/** In profile a raised paw reaches forward; higher, the head would hide it. */
const FORWARD = 0.85;
/**
 * The same under a head or a ruff that hangs lower: the paw stays in sight on
 * the chest, in the drawing of the resting arm.
 */
export const LOW_FORWARD = 0.42;
/** In profile a strike goes toward the target, never back past the body. */
const inProfile = (turn: number, casting: boolean, most: number) =>
  softly(casting ? -Math.abs(turn) : turn, most);
export const PAWS: Motion = {
  limbSwing(turn, { up, casting, lateral }) {
    if (lateral) return inProfile(turn, casting, FORWARD);
    const out = turn * up;
    if (out < 0) return turn * 0.5;
    return out > RAISE ? up * (RAISE + (out - RAISE) * 0.55) : turn;
  },
  armReach: { slide: 4, length: 1.55 },
  tailDrop: LOW_TAIL,
};
/** Paws under a ruff or a scarf that hides the chest's upper half. */
export const LOW_PAWS: Motion = {
  ...PAWS,
  raisedArms: ["down", "up"],
  limbSwing: (turn, pose) =>
    pose.lateral
      ? inProfile(turn, pose.casting, LOW_FORWARD)
      : PAWS.limbSwing!(turn, pose),
};
/** How far a hanging arm swings in profile: on a walk, and toward a target. */
const STROLL = 0.5,
  STRIKE = 1.15;
/**
 * Arms that hang down at rest. A brace that folded the paws on the belly would
 * cross these low over the feet, so it lifts them out to the sides instead;
 * they are as long as they get. From behind they only swing out: a raised palm
 * would be hidden by what is on the back.
 */
export const HANGING: Motion = {
  raisedArms: ["down", "left"],
  limbSwing(turn, pose) {
    const { up, casting, lateral } = pose;
    if (lateral) return inProfile(turn, casting, casting ? STRIKE : STROLL);
    return PAWS.limbSwing!(casting ? up * Math.abs(turn) : turn, pose);
  },
  armReach: { slide: 3, length: 1.1 },
  tailDrop: LOW_TAIL,
};
/** The same under a ruff or a scarf: in profile the paw stays in sight. */
export const HANGING_LOW: Motion = {
  ...HANGING,
  raisedArms: ["down"],
  limbSwing: (turn, pose) =>
    (pose.lateral ? LOW_PAWS : HANGING).limbSwing!(turn, pose),
};
/**
 * One arm hangs, on the viewer's left; the other holds something, and in
 * profile it is the one in front.
 */
export const ONE_HANGS: Motion = {
  ...PAWS,
  raisedArms: ["down"],
  limbSwing: (turn, pose) =>
    (pose.lateral || pose.up < 0 ? PAWS : HANGING).limbSwing!(turn, pose),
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
