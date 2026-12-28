/**
 * How an arm or a leg a scene bends leaves its own body. The game's never
 * end on it: from the front and from behind their root is under the torso;
 * in profile the near one is open there, and the body's fur runs on into it.
 * So a whole one, with its line all round it, may never be laid over its own
 * body while that body shows (check-arms.mts looks at every frame).
 */
import type { Lies } from "../props/limb-fur";
import type { ArmPart, Point } from "./arms";
import type { Armed } from "./resting";

export type LegPart = "legL" | "legR";
export interface DrawnLimb {
  who: Armed;
  part: ArmPart | LegPart;
  lies: Lies;
  /** Its own body was there before it, so it lies on that. */
  overBody: boolean;
  /** How long it is from its joint, against the game's own at rest. */
  long: number;
  /** Its joints in the place's units, for the construction lines. */
  joints: readonly [root: Point, bend: Point, end: Point];
}
/** A line all round it, on its own body: a sausage laid on a belly. */
export const closedOnItsBody = ({ lies, overBody }: DrawnLimb) =>
  lies === "behind" && overBody;

/** How one lies that is drawn over its body, or under it. */
export const liesWhen = (overBody: boolean): Lies =>
  overBody ? "across" : "behind";
