/** From the side, the near arm of one who lies on its belly: it is nearer to
 *  us than the head, so it lies over the cheek as it reaches ahead. It is round
 *  at the shoulder there: arm and sleeve are open into body and coat, and over
 *  a cheek that would be a cut end. For after raised-head.ts, which draws that
 *  head over everything. */
import { CHAMPION_OUTLINE } from "../../../../../apps/client/src/art-outline";
import { bendArm, type BentArm, type Point } from "../../../engine/arms";
import { layArm } from "../../../engine/lay-arm";
import { BODY_ART_IN_RIG } from "../../../engine/studio";
import { LIMB_FURS } from "../../../props/furs";
import { clothOver, cutFor } from "../../../props/sleeve";
import type { DrawsOn } from "../cast/roof-actors";
import { coatOn } from "../cast/film-looks";
import type { CoatCloth } from "./coat-cloth";

/** The round of its shoulder: a sleeve's in that sleeve's own cloth, as wide
 *  as it is there, or in the arm's own fur. */
function drawShoulder(
  c: CanvasRenderingContext2D,
  { who, from, elbow, paw, wide, size }: BentArm,
  coat: CoatCloth | undefined,
) {
  const unit = size * BODY_ART_IN_RIG,
    inArt = ({ x, y }: Point): Point => ({
      x: (x - from.x) / unit,
      y: (y - from.y) / unit,
    }),
    bare = {
      ...{ shoulder: inArt(from), elbow: inArt(elbow), paw: inArt(paw) },
      half: wide / 2 / unit,
    },
    sleeve = coat && cutFor(bare, 0),
    { ink, root } = LIMB_FURS[who].arm;
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  c.beginPath();
  c.arc(0, 0, sleeve?.arm.half ?? bare.half, 0, Math.PI * 2);
  c.strokeStyle = coat?.ink ?? ink;
  c.lineWidth = CHAMPION_OUTLINE * 2;
  c.stroke();
  c.fillStyle = sleeve ? clothOver(c, sleeve, coat.cloth) : root;
  c.fill();
  c.restore();
}
export const nearArmOver: DrawsOn = ({ c, studio, arms, p }) => {
  const coat = coatOn(studio, p);
  for (const pose of p.arms ?? []) {
    if (pose.arm !== "armR") continue;
    drawShoulder(c, bendArm(studio, p, pose), coat);
    layArm(studio, arms, p, pose, { inked: true });
  }
};
/** Both forearms, over what they hold on somebody else. */
export const forearmsOver: DrawsOn = ({ studio, arms, p }) => {
  for (const pose of p.arms ?? [])
    layArm(studio, arms, p, pose, { inked: true, only: "forearm" });
};
