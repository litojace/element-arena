/** A chestnut that somebody has before its belly in both its mitts, from the
 *  front: on its belly, and its forearms round it. */
import { bendArm } from "../../../engine/arms";
import { layArm } from "../../../engine/lay-arm";
import type { DrawsOn } from "../cast/roof-actors";

/** As large as the one Pyranda holds out, and so many rig units over the paws'
 *  own line. */
const BIG = 4.6,
  OVER = 3;
export const nutInMitts: DrawsOn = ({ c, studio, arms, p }) => {
  const poses = p.arms ?? [],
    paws = poses.map((pose) => bendArm(studio, p, pose).paw),
    middle = (of: "x" | "y") =>
      paws.reduce((sum, paw) => sum + paw[of], 0) / paws.length,
    size = studio.sizeOf(p);
  arms.fallingNut(c, { x: middle("x"), y: middle("y") - OVER * size }, BIG);
  for (const pose of poses) layArm(studio, arms, p, pose, { only: "forearm" });
};
