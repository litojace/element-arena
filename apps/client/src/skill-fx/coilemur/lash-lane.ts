import type { Ability } from "@arena/shared";
import { INK } from "../../fx-bits/current";
import { floorLane } from "../../fx-bits/floor-lane";
import type { Fx } from "../../fx-engine";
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
  const to = {
    x: x + Math.cos(angle) * a.range,
    y: y + Math.sin(angle) * a.range,
  };
  floorLane(
    fx,
    { from: { x, y }, to, width: a.radius * 2, color },
    0.1 + k * 0.14,
    0.7 + k * 0.3,
  );
  floorEdge(
    fx,
    to.x,
    to.y,
    a.radius * 1.6,
    { width: 2, color, ink: INK },
    0.8 * k,
  );
}
