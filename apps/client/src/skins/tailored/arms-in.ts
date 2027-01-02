import { sewnBeside } from "./armhole";
import {
  armIn,
  type ArmRest,
  type RestingArm,
} from "../../champion-redesign/plush/arm-rest";
import { RAISED_FROM } from "../../champion-redesign/plush/joints";
import type { FoldedArms } from "./folded-arms";
import type { Sewn } from "./armhole";
import { ON_SHOULDER, raisedArm } from "./sleeve";
import type { TailorView } from "./types";

export type Arm = Pick<RestingArm, "spine" | "wrist">;
/** One arm as a view shows it: its layer, what to name it, where it lies. */
export interface PlacedArm {
  part: "armL" | "armR";
  name: string;
  arm: Arm;
  sewn: Sewn;
}
/**
 * The arms of a champion, at rest and raised: hanging under its body, or
 * folded over it (folded-arms.ts).
 * `holding` is the one it casts less with (skins/free-paw.ts): the viewer's
 * left from the front, the far one in profile, where a raised near arm is
 * drawn alone. A champion that comes with a weapon (`hold`: Astrabun's mallet)
 * holds in that weapon's arm instead, the one it strikes with: the near one in
 * profile, where the other doesn't show. The rig turns it and never raises it.
 */
export function armsIn(
  { armsDir: dir, arms, across, raisedLonger }: TailorView,
  poses: ArmRest | FoldedArms,
): { free?: PlacedArm; holding?: PlacedArm } {
  const { hold, holdSide }: Pick<ArmRest, "hold" | "holdSide"> =
    "raised" in poses ? {} : poses;
  const isRaised = arms === "raised",
    { front, side, reach, size } =
      "raised" in poses
        ? { size: 1, ...poses.raised }
        : {
            ...RAISED_FROM,
            reach: ON_SHOULDER,
            size: 1,
          };
  if (dir === "left" && holdSide)
    return {
      holding: { part: "armR", name: "near", arm: holdSide, sewn: "across" },
    };
  if (dir === "left") {
    const near = isRaised
      ? raisedArm(side, 38, 1, 0, size, raisedLonger)
      : armIn(poses, dir);
    return {
      free: { part: "armR", name: "near", arm: near, sewn: "across" },
      ...(!isRaised &&
        poses.far && {
          holding: { part: "armL", name: "far", arm: poses.far, sewn: "under" },
        }),
    };
  }
  const raised = (way: 1 | -1) =>
    raisedArm(
      [100 + way * (front[0] - 100), front[1]],
      0,
      way,
      across ? ON_SHOULDER : reach,
      size,
      raisedLonger,
    );
  const right: PlacedArm = {
      part: "armR",
      name: "r",
      arm: hold ?? (isRaised ? raised(1) : armIn(poses, dir)),
      sewn: sewnBeside(hold ? "rest" : arms, across),
    },
    left: PlacedArm = {
      part: "armL",
      name: "l",
      arm: isRaised ? raised(-1) : armIn(poses, dir, true),
      sewn: sewnBeside(arms, across),
    };
  // From behind, the paw that holds is on the other side of the picture.
  return dir === "up" || hold
    ? { free: left, holding: right }
    : { free: right, holding: left };
}
