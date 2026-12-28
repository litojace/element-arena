/**
 * How an arm or a leg a scene bends leaves its own body. The game's never
 * end on it: from the front and from behind their root is under the torso;
 * in profile the near one is open there, and the body's fur runs on into it.
 * So a whole one, with its line all round it, may never be laid over its own
 * body while that body shows (check-arms.mts looks at every frame).
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import type { SoftLimb } from "../props/soft-limb";
import type { ArmPart, Armed, Point } from "./arms";

export type LegPart = "legL" | "legR";
export interface DrawnLimb {
  who: Armed;
  part: ArmPart | LegPart;
  lies: SoftLimb["lies"];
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

/** Whether the rig lays that part of a champion over its torso just now. */
export const overTorso = (order: readonly Part[], part: ArmPart) =>
  order.indexOf(part) > order.indexOf("body");
/** How one lies that is drawn over its body, or under it. */
export const liesWhen = (overBody: boolean): SoftLimb["lies"] =>
  overBody ? "across" : "behind";
