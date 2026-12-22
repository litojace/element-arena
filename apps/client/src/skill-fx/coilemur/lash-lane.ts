import type { Ability } from "@arena/shared";
import type { Fx } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { SQ } from "../../ultimate-fx/solids";

/** The floor a thrown magnet or wire will cross, as its warning: `k` 0..1. */
export function lashLane(
  fx: Fx,
  g: G,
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
  g.lineStyle(1.5, color, 0.35 + k * 0.4)
    .lineBetween(x + nx, y + ny, ex + nx, ey + ny)
    .lineBetween(x - nx, y - ny, ex - nx, ey - ny);
  fx.floor
    .lineStyle(2, color, 0.8 * k)
    .strokeEllipse(ex, ey, a.radius * 3.2, a.radius * 3.2 * SQ);
}
