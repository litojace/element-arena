import type { Fx } from "../fx-engine";

/** The ground's squash, as the skill effects draw it. */
export const SQ = 0.82;
/** Enough that an area this wide has no corners to see. */
const CORNERS = 56;

/**
 * An area's true edge on the floor: a line with ink under it, so it reads on
 * a light court and a dark one.
 */
export function floorEdge(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  { width, color, ink }: { width: number; color: number; ink: number },
  alpha: number,
) {
  fx.floorSolid
    .lineStyle(width + 3, ink, 0.45 * alpha)
    .strokeEllipse(x, y + 1.5, r * 2, r * 2 * SQ, CORNERS);
  fx.floorSolid
    .lineStyle(width, color, alpha)
    .strokeEllipse(x, y, r * 2, r * 2 * SQ, CORNERS);
}
