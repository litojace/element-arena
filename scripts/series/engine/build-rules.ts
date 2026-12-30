/**
 * What is right about how a figure is built (docs/series/arm-guide.md and
 * leg-guide.md), for check-build.mts: each rule says of what measure-build.ts
 * saw whether it is broken, and how.
 */
import type { ArmSeen, BuildSeen } from "./measure-build";

export type Rule =
  | "root on the joint"
  | "elbow outside"
  | "upper arm under the torso"
  | "no arm over a face"
  | "far arm behind its body"
  | "bag over the scarf"
  | "chin over the scarf"
  | "raised arm under the scarf"
  | "hips level"
  | "soles flat"
  | "shadow on the floor"
  | "leans";
export interface Broken {
  rule: Rule;
  /** Whose, and which limb, and what was measured. */
  what: string;
  /** The same, to look an accepted one up by (build-accepted.ts). */
  by?: { who: string; arm: string; much: number };
}

/** What a rule says of a scarf over its wearer's chin, if it is. */
export const chinFault = (spots: number) =>
  spots > TOUCHES ? `${spots} spots of the scarf over its chin` : undefined;

export const raisedArmFault = (spots: number) =>
  spots ? `${spots} spots of its raised arm over the scarf` : undefined;

/** In rig units: a joint is one spot. */
const OFF_JOINT = 0.6;
/** So much of an arm's breadth is outside the torso at the elbow, at least. */
const ELBOW_OUT = 0.35;
/** Only for an arm that rests on a lid: it reaches toward us, its elbow before
 *  its own side, so less of it is past the torso (mostly 14% to 33%). */
const ELBOW_OUT_ON_LID = 0.12;
/** So much of the torso's side line shows where the upper arm is, at least. */
const SIDE_LINE = 0.6;
/** So many spots are more than an edge that touches. */
const TOUCHES = 3;
/** (Sitting, the far one is 0.7 up: as the owner approved it.) */
const HIPS_APART = 0.8;
/** In radians: a sole that is flat; and how far one who runs or skids leans. */
const FLAT = 0.1,
  LEANS = 0.05;
/** Between two looks at it, a third of a second apart, in rig units. */
const FAST = 10;
/** In rig units; and as wide as a shadow in the air may be, of its own. */
const OFF_FLOOR = 0.6,
  NARROWER = 0.97;

function brokenByArm(who: string, it: ArmSeen): Broken[] {
  const broken: Broken[] = [],
    tell = (rule: Rule, what: string, much?: number) =>
      void broken.push({
        ...{ rule, what: `${who} ${it.arm}: ${what}` },
        by: much === undefined ? undefined : { who, arm: it.arm, much },
      });
  if (it.offJoint > OFF_JOINT)
    tell("root on the joint", `${it.offJoint.toFixed(1)} off its joint`);
  const out = it.reaches ? ELBOW_OUT_ON_LID : ELBOW_OUT;
  if (it.elbowOut !== undefined && it.elbowOut < out)
    tell(
      "elbow outside",
      `${(it.elbowOut * 100).toFixed(0)}% of its elbow is past the torso`,
      it.elbowOut,
    );
  if (it.sideLine !== undefined && it.sideLine < SIDE_LINE)
    tell(
      "upper arm under the torso",
      `${(it.sideLine * 100).toFixed(0)}% of the torso's side line shows`,
    );
  if (it.overFace > TOUCHES)
    tell("no arm over a face", `${it.overFace} spots over the head`);
  const raised = raisedArmFault(it.overScarf);
  if (raised) tell("raised arm under the scarf", raised);
  if (it.overBody > TOUCHES)
    tell("far arm behind its body", `${it.overBody} spots over the torso`);
  return broken;
}
/** The same body a moment ago and a moment later, in the same shot. */
export interface Around {
  before?: BuildSeen;
  after?: BuildSeen;
}
/** How far one leans the way it goes, if it goes anywhere fast. */
function leansOn(seen: BuildSeen, { before, after }: Around) {
  // (Going over from a run into a skid, it is on its way from one to the other.)
  if (!seen.lean || seen.lean.way !== before?.lean?.way) return undefined;
  // (Nor is one judged who stands still a moment later: it stops, upright.)
  if (after && !after.lean) return undefined;
  const gone = seen.x - before.x;
  return Math.abs(gone) < FAST
    ? undefined
    : seen.lean.toRight * Math.sign(gone);
}
export function brokenRules(seen: BuildSeen, around: Around = {}): Broken[] {
  const { who, arms, scarfOverBag, scarfOverChin, legs, shadow, lean } = seen,
    broken = arms.flatMap((arm) => brokenByArm(who, arm)),
    tell = (rule: Rule, what: string) =>
      void broken.push({ rule, what: `${who}: ${what}` });
  if (scarfOverBag > TOUCHES)
    tell("bag over the scarf", `${scarfOverBag} spots of the scarf over it`);
  const chin = chinFault(scarfOverChin);
  if (chin) tell("chin over the scarf", chin);
  if ((legs.hipsApart ?? 0) > HIPS_APART)
    tell("hips level", `${legs.hipsApart!.toFixed(1)} apart`);
  for (const sole of legs.soles)
    if (sole > FLAT) tell("soles flat", `turned ${sole.toFixed(2)}`);
  if (shadow && (shadow.offFloor > OFF_FLOOR || shadow.wide > NARROWER))
    tell(
      "shadow on the floor",
      `${shadow.offFloor.toFixed(1)} off it, ${(shadow.wide * 100).toFixed(0)}% as wide as standing`,
    );
  const on = leansOn(seen, around);
  if (lean && on !== undefined && on * (lean.way === "runs" ? 1 : -1) < LEANS)
    tell("leans", `${lean.way}, and leans ${on.toFixed(2)} the way it goes`);
  return broken;
}
