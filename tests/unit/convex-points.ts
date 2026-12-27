import { convexPath } from "../../apps/client/src/graphics-list/convex-path";

/** The renderer's check on the first `length` of these points, written as it
 *  has them: x, y and width in turn, after another path's. */
export const convexPoints = (
  path: readonly { x: number; y: number }[],
  length = path.length,
) =>
  convexPath(
    Float64Array.from([...[7, 7, 1], ...path.flatMap((p) => [p.x, p.y, 1])]),
    3,
    length,
  );
