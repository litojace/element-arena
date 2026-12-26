import { smoothstep } from "../animation/fade-curves";
import type { Fx } from "../fx-engine";
import { SQ } from "./solids";

/** Enough that an area this wide has no corners to see. */
const CORNERS = 56;
/** How long an edge takes to go once its area is over (s). */
const GOES = 0.15;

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

/** How much of an edge is left `t` seconds after its area stopped hitting. */
export const edgeLeft = (t: number) => 1 - smoothstep(0, GOES, t);

/**
 * How much is left of the edge one blow drew, `t` seconds after it: read as it
 * lands, and gone well before what the blow leaves on the floor, which must
 * not look as if it could still hurt.
 */
export const struckEdge = (t: number) => 1 - smoothstep(0.12, 0.32, t);

/**
 * How strongly a warning shows `k` (0 to 1) of the way through its cast: there
 * and read from the first frame, since players act on it, but not whole in one.
 */
export const warnedAt = (k: number) => Math.min(1, 0.55 + k * 3.6);
