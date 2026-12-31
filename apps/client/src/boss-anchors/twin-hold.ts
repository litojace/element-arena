// A twin holding on to something: one front arm reaches out to its side and
// its curl stays in one place, however the body bobs. The same place in
// today's drawing and the redesign's, so whatever they hold fits both.
import type { TwinPose } from "../boss-vector-twins";

/** x to the right, y down (rig units). */
interface Pt {
  x: number;
  y: number;
}

/**
 * The middle of the curl that holds on, from the bell's middle at rest (rig
 * units: x out to the side it holds on, y down).
 */
export const TWIN_HOLD: Pt = { x: 62, y: 20 };
/** How far the arm is raised from hanging straight down (radians). */
const RAISED = 1.05;

const turned = ({ x, y }: Pt, by: number): Pt => ({
  x: x * Math.cos(by) - y * Math.sin(by),
  y: x * Math.sin(by) + y * Math.cos(by),
});
/**
 * Where on the bell the arm that holds on is rooted, and its lean, for its
 * curl to be at TWIN_HOLD. `curl` is where the curl is in the arm's own
 * drawing, from its root, on an arm that curls to the right.
 */
export function holdingArm(q: TwinPose, way: 1 | -1, curl: Pt) {
  const lean = -way * RAISED,
    reach = turned({ x: curl.x * way * q.squash, y: curl.y / q.squash }, lean),
    root = turned(
      {
        x: way * TWIN_HOLD.x - q.dx - reach.x,
        // The pose's heights are up, the bell's down.
        y: TWIN_HOLD.y + q.dy - reach.y,
      },
      -q.roll,
    );
  // Laid on the bell, it turns with it: turned back, it doesn't.
  return { u: root.x, v: root.y, rot: lean - q.roll };
}
