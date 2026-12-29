/**
 * The shadow the box on the step throws in over the sill while the sky
 * flashes: the light stands far behind the wood, 20 degrees up and a little to
 * the right, so the shadow comes toward us and leans left, 2.7 times as long
 * as the box is high. Measured in Blender with this doorway's own eye.
 */
import type { Point } from "../engine/perspective";
import type { BoxPose } from "../engine/studio";
import { lidsTop } from "../props/box-panels";

/** Its corners from the middle of the box's foot, in the drawing's units: the
 *  foot's front right, the lid's right, near left and far left, the foot's
 *  back left. The box itself covers the rest. */
const CORNERS: readonly Point[] = [
  [60, -2],
  [49, 71],
  [-74, 85],
  [-97, 45],
  [-58, -18],
];

export const flashShadow = (box: { x: number; y: number }): Point[] =>
  CORNERS.map(([x, y]) => [box.x + x, box.y + y]);

/** The box itself then: its lid takes the light, what is toward us does not.
 *  (Drawn over the box alone.) */
export function shadeNearSides(
  c: CanvasRenderingContext2D,
  box: BoxPose & { x: number; y: number },
  dark: number,
) {
  c.beginPath();
  c.rect(box.x - 200, box.y - 200, 400, 400);
  const [first, ...rest] = lidsTop(box, box.view);
  c.moveTo(...first);
  for (const corner of rest) c.lineTo(...corner);
  c.closePath();
  c.fillStyle = `rgba(14,12,34,${dark})`;
  c.fill("evenodd");
}
