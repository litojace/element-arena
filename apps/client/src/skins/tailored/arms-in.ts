import {
  armIn,
  type ArmRest,
  type RestingArm,
} from "../../champion-redesign/plush/arm-rest";
import { UNDER_SHOULDER } from "../../champion-redesign/plush/joints";
import type { Sewn } from "./armhole";
import { raisedArm } from "./sleeve";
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
 * The arms of a champion whose arms hang under its body, at rest and raised.
 * `holding` is the one it casts less with (skins/free-paw.ts): the viewer's
 * left from the front, the far one in profile, where a raised near arm is
 * drawn alone.
 */
export function armsIn(
  { armsDir: dir, arms }: TailorView,
  poses: ArmRest,
): { free: PlacedArm; holding?: PlacedArm } {
  const isRaised = arms === "raised";
  if (dir === "left") {
    const near = isRaised ? raisedArm([105, 126], 38) : armIn(poses, dir);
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
      [100 + way * (UNDER_SHOULDER[0] - 100), UNDER_SHOULDER[1]],
      0,
      way,
      4,
    );
  const right: PlacedArm = {
      part: "armR",
      name: "r",
      arm: isRaised ? raised(1) : armIn(poses, dir),
      sewn: "under",
    },
    left: PlacedArm = {
      part: "armL",
      name: "l",
      arm: isRaised ? raised(-1) : armIn(poses, dir, true),
      sewn: "under",
    };
  // From behind, the paw that holds is on the other side of the picture.
  return dir === "up"
    ? { free: left, holding: right }
    : { free: right, holding: left };
}
