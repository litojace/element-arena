/** One arm the scene bends, laid on the picture: alone, nothing noted down. */
import type { Arms } from "../props/arms";
import type { BuiltArm } from "../props/built-arm";
import { bendArm, type ArmPose } from "./arms";
import { liesWhen, overTorso } from "./limb-roots";
import type { Placed } from "./stage";
import type { Studio } from "./studio";
import { torsoSide } from "./torso-side";

/** Whether an arm lies on its own torso: from the side the near one does,
 *  from the front one laid over it, or one the rig lays so. (Where the scene
 *  says the shoulder is, that is out of sight: there is no body to lie on.) */
export function onItsTorso({ figures }: Studio, p: Placed, pose: ArmPose) {
  const layer = pose.layer ?? "own",
    facing = figures.facing(p.id);
  if (pose.from || layer === "behind") return false;
  if (facing === "left" || facing === "right") return pose.arm === "armR";
  if (pose.bones) return false;
  return layer !== "own" || overTorso(figures.order(p.id), pose.arm);
}
/** Its body alone, for the root of a limb that grows out of it. */
export const drawsTorso =
  (studio: Studio, p: Placed) => (on: CanvasRenderingContext2D) => {
    studio.figures.drawOnly(["body"], { asPosed: true });
    studio.drawCell(p, 0, undefined, on);
    studio.figures.drawAgain();
  };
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
  const bent = bendArm(studio, p, pose),
    lies = liesWhen(onItsTorso(studio, p, pose)),
    // (Pyranda's has its strap on it, which goes under the arm.)
    itsBody = p.id === "pyranda" ? undefined : drawsTorso(studio, p);
  arms.draw(on, bent, lies, {
    ...{ nut: only ? undefined : pose.nut, inked, itsBody },
    built: pose.bones && {
      ...{ at: bent.at, lean: bent.lean, only },
      side: crook ? torsoSide(studio, p, pose.arm) : undefined,
      far: bent.at === "side" && pose.arm === "armL",
    },
  });
  return bent;
}
