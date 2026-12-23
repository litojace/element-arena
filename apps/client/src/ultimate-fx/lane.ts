import type { Pt } from "./solids";

/** A straight lane across the court, for what rolls along it. */
export interface Lane {
  x: number;
  y: number;
  angle: number;
  /** Half its width. */
  half: number;
}
/** A spot `along` the lane and `across` it, on the floor. */
export const onLane = (l: Lane, along: number, across: number): Pt => ({
  x: l.x + Math.cos(l.angle) * along - Math.sin(l.angle) * across,
  y: l.y + Math.sin(l.angle) * along + Math.cos(l.angle) * across,
});
