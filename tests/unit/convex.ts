import { convexPath } from "../../apps/client/src/graphics-list/convex-path";
import { STRIDE } from "../../apps/client/src/graphics-list/path-points";

/** Whether a match fills the shape through `points` as a fan, uncut. */
export function isConvex(points: readonly { x: number; y: number }[]) {
  const path = new Float64Array(points.length * STRIDE);
  points.forEach((p, i) => path.set([p.x, p.y], i * STRIDE));
  return convexPath(path, 0, points.length);
}
