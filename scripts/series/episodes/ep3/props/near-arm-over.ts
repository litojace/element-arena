/** From the side, the near arm of one who lies on its belly: it is nearer to
 *  us than the head, so it lies over the cheek as it reaches ahead. For after
 *  raised-head.ts, which draws that head over everything. */
import { layArm } from "../../../engine/lay-arm";
import type { DrawsOn } from "../cast/roof-actors";

export const nearArmOver: DrawsOn = ({ studio, arms, p }) => {
  for (const pose of p.arms ?? [])
    if (pose.arm === "armR") layArm(studio, arms, p, pose, { inked: true });
};
