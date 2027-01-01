/** One arm the scene bends, laid on the picture: alone, nothing noted down. */
import { isAcross } from "./across";
import type { Arms } from "../props/arms";
import type { BuiltArm } from "../props/built-arm";
import type { UpTo } from "../props/torso-edge";
import { bendArm, type ArmPart, type ArmPose } from "./arms";
import { liesWhen } from "./limb-roots";
import type { Placed } from "./stage";
import type { Studio } from "./studio";
import { torsoSide } from "./torso-side";

/** Whether an arm lies on its own torso: from the side the near one does, from
 *  the front one that reaches forward onto a lid, from behind none. */
export function onItsTorso({ figures }: Studio, p: Placed, pose: ArmPose) {
  if (pose.layer === "behind") return false;
  const facing = figures.facing(p.id);
  if (isAcross(facing)) return facing === "down" && !!pose.overEdge;
  return pose.arm === "armR";
}
/** Its body alone, for the root of a limb that grows out of it; `bare` without
 *  its belly. */
export const drawsTorso =
  (studio: Studio, p: Placed, how?: { bare: boolean }) =>
  (on: CanvasRenderingContext2D) => {
    studio.figures.drawTorsos(how);
    studio.drawCell(p, 0, undefined, on);
    studio.figures.drawAgain();
  };
export const isLeftOut = ({ leftOut }: Studio, who: string, arm: ArmPart) =>
  leftOut?.who === who && leftOut.arm === arm;
/** The arm alone, nothing noted down. */
export function layArm(
  studio: Studio,
  arms: Arms,
  p: Placed,
  pose: ArmPose,
  {
    on = studio.c,
    inked = false,
    only,
    crook = false,
  }: {
    on?: CanvasRenderingContext2D;
    inked?: boolean;
    only?: BuiltArm["only"];
    /** From the front, folded in before its torso: open into it there. */
    crook?: boolean;
  } = {},
) {
  const bent = bendArm(studio, p, pose);
  if (isLeftOut(studio, p.id, pose.arm)) return bent;
  const lies = liesWhen(onItsTorso(studio, p, pose)),
    side = (end: UpTo) => torsoSide(studio, p, pose.arm, end);
  arms.draw(on, bent, {
    ...{ nut: only ? undefined : pose.nut, inked, only },
    ...{ at: bent.at, lean: bent.lean },
    lies,
    side: crook ? side("armpit") : undefined,
    under: lies === "across" && bent.at !== "side" ? side("chin") : undefined,
    far: bent.at === "side" && pose.arm === "armL",
  });
  return bent;
}
