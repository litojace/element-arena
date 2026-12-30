/** What a limb the scene bends lies on of its own body, or of the coat over it:
 *  the rule alone, nothing drawn. */
import { isAcross } from "./across";
import type { ArmPose } from "./arms";
import type { LegPose } from "./legs";
import { liesBefore } from "./skeleton";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** Whether it wears a coat, whose cloth is over its body and its hips. */
export const wearsCoat = ({ figures }: Studio, { id }: Placed) =>
  !!figures.lookOf(id)?.sleeve;
/** Whether an arm lies on its own torso: from the side the near one does; from
 *  the front one that reaches forward onto a lid, and one that folds in before
 *  its coat (a sleeve is sewn on at the shoulder); from behind none. */
export function onItsTorso(studio: Studio, p: Placed, pose: ArmPose) {
  if (pose.layer === "behind") return false;
  const facing = studio.figures.facing(p.id);
  if (isAcross(facing))
    return (
      facing === "down" &&
      (!!pose.overEdge || (liesBefore(pose.bones) && wearsCoat(studio, p)))
    );
  return pose.arm === "armR";
}
/** The near one is over its body, but under the hem of a coat: standing or
 *  sitting, or its thigh would end in a cut on the cloth. */
export const legIsOver = (studio: Studio, p: Placed, { near }: LegPose) =>
  !!near && !wearsCoat(studio, p);
