/** The upper edge of something that somebody stands behind: a line from left to
 *  right, that goes on level past both its ends. */
import type { Point } from "./perspective";

/** How high that edge is at `x`. */
export function heightOn(edge: readonly Point[], x: number) {
  const next = edge.findIndex(([at]) => at > x);
  if (next === 0) return edge[0][1];
  if (next < 0) return edge[edge.length - 1][1];
  const [a, b] = [edge[next - 1], edge[next]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
}

/** All of `c` that is lower than that edge, moved down by so much. */
function below(
  c: CanvasRenderingContext2D,
  edge: readonly Point[],
  down: number,
) {
  const [first, last] = [edge[0], edge[edge.length - 1]],
    line = [[first[0] - FAR, first[1]], ...edge, [last[0] + FAR, last[1]]];
  c.beginPath();
  for (const [x, y] of line) c.lineTo(x, y + down);
  c.lineTo(last[0] + FAR, FAR);
  c.lineTo(first[0] - FAR, FAR);
  c.clip();
}
/** So far over it a rope that is tied round the thing still shows. */
const ABOVE = 5,
  FAR = 8000;
/** Draws only what is lower than that edge from here on, and before its rope. */
export const clipToBelow = (
  c: CanvasRenderingContext2D,
  edge: readonly Point[],
) => below(c, edge, -ABOVE);
/** Only what is on the thing itself. */
export const clipToThing = (
  c: CanvasRenderingContext2D,
  edge: readonly Point[],
) => below(c, edge, 0);
