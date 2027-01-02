/** An arm whose mitt is in its coat from the side: what is past the front edge
 *  of the coat's near half is under the far half, and isn't seen. */
import { placeOf, type ArmPose } from "../../../engine/arms";
import { layArm } from "../../../engine/lay-arm";
import type { DrawsOn } from "../cast/roof-actors";

/** That edge on Pyranda's coat from the side as it sits: so far ahead of its
 *  middle, in rig units. */
const COAT_EDGE = 8;
/** Farther than any arm reaches. */
const FAR = 400;
export const armInCoat =
  (pose: ArmPose, facing: "left" | "right"): DrawsOn =>
  ({ c, studio, arms, p }) => {
    const ahead = facing === "left" ? -1 : 1,
      edge = placeOf(studio, p, { x: ahead * COAT_EDGE, y: 0 }).x,
      behind = placeOf(studio, p, { x: -ahead * FAR, y: 0 }).x;
    c.save();
    c.beginPath();
    c.rect(Math.min(edge, behind), 0, Math.abs(behind - edge), c.canvas.height);
    c.clip();
    layArm(studio, arms, p, pose);
    c.restore();
  };
