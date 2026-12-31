import type { Fx } from "../fx-engine";

export interface FloorCone {
  x: number;
  y: number;
  range: number;
  angle: number;
  /** Half its opening (radians). */
  spread: number;
  color: number;
  ink: number;
}
/**
 * The slice of floor a move hits: a tint and its true edge, ink under it so
 * it reads on pale wood and on a dark roof alike. `fill` and `edge` are the
 * strengths of the tint and of the edge.
 */
export function floorCone(
  fx: Fx,
  { x, y, range, angle, spread, color, ink }: FloorCone,
  fill: number,
  edge: number,
) {
  const g = fx.floorSolid,
    slice = () => g.slice(x, y, range, angle - spread, angle + spread);
  g.fillStyle(color, fill);
  slice().fillPath();
  for (const [across, tone, alpha] of [
    [5.5, ink, 0.5 * edge],
    [2.5, color, edge],
  ] as const) {
    g.lineStyle(across, tone, alpha);
    slice().strokePath();
  }
}
