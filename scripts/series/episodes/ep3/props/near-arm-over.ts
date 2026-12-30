/** From the side, the near arm of one who lies on its belly: it is nearer to
 *  us than the head, so it lies over the cheek as it reaches ahead. Its sleeve
 *  is round at the shoulder there: a sleeve is open into its coat, and over a
 *  cheek that would be a cut end. For after raised-head.ts, which draws that
 *  head over everything. */
import { CHAMPION_OUTLINE } from "../../../../../apps/client/src/art-outline";
import { bendArm, type Point } from "../../../engine/arms";
import { layArm } from "../../../engine/lay-arm";
import { BODY_ART_IN_RIG } from "../../../engine/studio";
import { clothOver } from "../../../props/sleeve";
import type { DrawsOn } from "../cast/roof-actors";
import { SOFT_COATS } from "../cast/film-looks";
import type { CoatCloth } from "./soft-coat";

/** Half as wide as the sleeve is there, in the body's own art units. */
const SHOULDER = 8;

/** The round of its shoulder, in the sleeve's own light across the arm. */
function drawShoulder(
  c: CanvasRenderingContext2D,
  from: Point,
  elbow: Point,
  unit: number,
  { cloth, ink }: CoatCloth,
) {
  const long = Math.hypot(elbow.x - from.x, elbow.y - from.y) || 1,
    wide = SHOULDER * unit,
    out = {
      x: (-(elbow.y - from.y) / long) * wide,
      y: ((elbow.x - from.x) / long) * wide,
    };
  c.save();
  c.beginPath();
  c.arc(from.x, from.y, wide, 0, Math.PI * 2);
  c.strokeStyle = ink;
  c.lineWidth = CHAMPION_OUTLINE * 2 * unit;
  c.stroke();
  c.fillStyle = clothOver(
    c,
    {
      inner: [{ x: from.x - out.x, y: from.y - out.y }],
      outer: [{ x: from.x + out.x, y: from.y + out.y }],
    },
    cloth,
  );
  c.fill();
  c.restore();
}
export const nearArmOver: DrawsOn = ({ c, studio, arms, p }) => {
  const coat = SOFT_COATS[p.id];
  for (const pose of p.arms ?? []) {
    if (pose.arm !== "armR") continue;
    if (coat) {
      const { from, elbow } = bendArm(studio, p, pose);
      drawShoulder(c, from, elbow, studio.sizeOf(p) * BODY_ART_IN_RIG, coat);
    }
    layArm(studio, arms, p, pose, { inked: true });
  }
};
