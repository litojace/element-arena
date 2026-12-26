import {
  armIn,
  type ArmRest,
  type RestingArm,
} from "../../champion-redesign/plush/arm-rest";
import { UNDER_SHOULDER } from "../../champion-redesign/plush/joints";
import type { FoldedArms } from "./folded-arms";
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
 * The arms of a champion, at rest and raised: hanging under its body, or
 * folded over it (folded-arms.ts).
 * `holding` is the one it casts less with (skins/free-paw.ts): the viewer's
 * left from the front, the far one in profile, where a raised near arm is
 * drawn alone.
 */
export function armsIn(
  { armsDir: dir, arms }: TailorView,
  poses: ArmRest | FoldedArms,
): { free: PlacedArm; holding?: PlacedArm } {
  const isRaised = arms === "raised",
    { front, side, reach, size } =
      "raised" in poses
        ? { size: 1, ...poses.raised, reach: 0 }
        : {
            front: UNDER_SHOULDER,
            side: [105, 126] as const,
            reach: 4,
            size: 1,
          };
  if (dir === "left") {
    const near = isRaised ? raisedArm(side, 38, 1, 0, size) : armIn(poses, dir);
    return {
      free: { part: "armR", name: "near", arm: near, sewn: "across" },
      ...(!isRaised &&
        poses.far && {
          holding: { part: "armL", name: "far", arm: poses.far, sewn: "under" },
        }),
    };
  }
  const raised = (way: 1 | -1) =>
    raisedArm([100 + way * (front[0] - 100), front[1]], 0, way, reach, size);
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
