import { STRIDE } from "./path-points";

/** Whether an edge points into the lower half of the circle of directions. */
const headsDown = (dx: number, dy: number) => dy > 0 || (dy === 0 && dx > 0);

/**
 * True when the closed polygon through the `length` points of `xyw` that
 * start at `from` is convex and simple, so triangles between its points cover
 * it exactly once. Repeated points and straight runs are allowed; a star
 * (turns all one way but winding twice) is not.
 */
export function convexPath(xyw: Float64Array, from: number, length: number) {
  if (length < 3) return false;
  const end = from + length * STRIDE;
  let sign = 0;
  // How often its edges pass from heading down to heading up or back. Turning
  // one way all along, they do so twice for each time round: no angles needed.
  let passes = 0;
  let px = xyw[end - STRIDE],
    py = xyw[end - STRIDE + 1];
  let dx0 = 0,
    dy0 = 0;
  // The last edge with length, to measure turns from.
  for (let i = end - STRIDE * 2; i >= from; i -= STRIDE) {
    dx0 = px - xyw[i];
    dy0 = py - xyw[i + 1];
    if (Math.abs(dx0) + Math.abs(dy0) >= 1e-6) break;
  }
  if (Math.abs(dx0) + Math.abs(dy0) < 1e-6) return false;
  let edges = 0;
  for (let i = from; i < end; i += STRIDE) {
    const x = xyw[i],
      y = xyw[i + 1],
      dx = x - px,
      dy = y - py;
    px = x;
    py = y;
    // A closing point a rounding error from the first is not an edge.
    if (Math.abs(dx) + Math.abs(dy) < 1e-6) continue;
    edges++;
    const cross = dx0 * dy - dy0 * dx;
    const lengths = (dx0 * dx0 + dy0 * dy0) * (dx * dx + dy * dy);
    // Straight on, give or take rounding: still heading as it was.
    if (cross * cross <= 1e-18 * lengths) {
      if (dx0 * dx + dy0 * dy < 0) return false; // Doubles back on itself.
      continue;
    }
    const s = cross > 0 ? 1 : -1;
    if (sign && s !== sign) return false;
    sign = s;
    if (headsDown(dx0, dy0) !== headsDown(dx, dy)) passes++;
    dx0 = dx;
    dy0 = dy;
  }
  // A simple convex polygon turns exactly once round.
  return edges >= 3 && sign !== 0 && passes <= 2;
}
