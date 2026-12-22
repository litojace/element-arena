import type { Ability } from "@arena/shared";
import type { Fx } from "../../fx-engine";
import { INK } from "../../fx-bits/current";
import { floorEdge } from "../../ultimate-fx/floor-edge";

/** The floor a thrown magnet or wire will cross, as its warning: `k` 0..1. */
export function lashLane(
  fx: Fx,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  k: number,
) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)],
    ex = x + cos * a.range,
    ey = y + sin * a.range,
    [nx, ny] = [-sin * a.radius, cos * a.radius];
  fx.floorSolid
    .lineStyle(a.radius * 2, color, 0.1 + k * 0.14)
    .lineBetween(x, y, ex, ey);
  // Ink under each edge, or a yellow line is lost on a light court's wood.
  for (const [width, tone, alpha] of [
    [5.5, INK, 0.25 + k * 0.25],
    [2.5, color, 0.7 + k * 0.3],
  ] as const)
    for (const side of [1, -1])
      fx.floorSolid
        .lineStyle(width, tone, alpha)
        .lineBetween(
          x + nx * side,
          y + ny * side,
          ex + nx * side,
          ey + ny * side,
        );
  floorEdge(fx, ex, ey, a.radius * 1.6, { width: 2, color, ink: INK }, 0.8 * k);
}
