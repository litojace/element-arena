import type { Fx } from "../fx-engine";
import type { Pt } from "../ultimate-fx/lightning";
import { INK } from "./current";

export interface FloorLane {
  from: Pt;
  to: Pt;
  /** As wide as it hits. */
  width: number;
  color: number;
  /** What its edges are lined in, over which ink, if not its own colour. */
  rim?: number;
  ink?: number;
}
/**
 * The strip of floor a move hits, or is about to: a tint and its two true
 * edges, ink under each so they read on pale wood and on a dark roof alike.
 * `fill` and `edge` are the strengths of the tint and of the edges.
 */
export function floorLane(
  fx: Fx,
  { from, to, width, color, rim = color, ink = INK }: FloorLane,
  fill: number,
  edge: number,
) {
  const long = Math.hypot(to.x - from.x, to.y - from.y) || 1,
    nx = (-(to.y - from.y) / long) * (width / 2),
    ny = ((to.x - from.x) / long) * (width / 2),
    g = fx.floorSolid;
  g.lineStyle(width, color, fill).lineBetween(from.x, from.y, to.x, to.y);
  for (const [across, tone, alpha] of [
    [5.5, ink, 0.5 * edge],
    [2.5, rim, edge],
  ] as const)
    for (const side of [1, -1])
      g.lineStyle(across, tone, alpha).lineBetween(
        from.x + nx * side,
        from.y + ny * side,
        to.x + nx * side,
        to.y + ny * side,
      );
}
