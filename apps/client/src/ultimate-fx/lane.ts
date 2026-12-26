import type Phaser from "phaser";
import { inView } from "../battle/in-view";
import type { G } from "../fx-kits";
import { fillQuad } from "../graphics-list/band-shape";
import type { Pt } from "./solids";

/** A straight lane across the court, for what rolls along it. */
export interface Lane {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  /** Half its width. */
  readonly half: number;
  /** One step along it: `angle`'s cos and sin, worked out once. */
  readonly dx: number;
  readonly dy: number;
}
export const laneAt = (
  x: number,
  y: number,
  angle: number,
  half: number,
): Lane => ({ x, y, angle, half, dx: Math.cos(angle), dy: Math.sin(angle) });

/** A spot `along` the lane and `across` it, on the floor. */
export const onLane = (l: Lane, along: number, across: number): Pt => ({
  x: l.x + l.dx * along - l.dy * across,
  y: l.y + l.dy * along + l.dx * across,
});

/**
 * Fill the lane from `from` to `to` along it, `half` to each side at its near
 * end and `farHalf` at its far one.
 */
export function fillLane(
  g: G,
  l: Lane,
  from: number,
  to: number,
  half = l.half,
  farHalf = half,
) {
  const { x, y, dx, dy } = l,
    x0 = x + dx * from,
    y0 = y + dy * from,
    x1 = x + dx * to,
    y1 = y + dy * to;
  fillQuad(
    g,
    x0 + dy * half,
    y0 - dx * half,
    x1 + dy * farHalf,
    y1 - dx * farHalf,
    x1 - dy * farHalf,
    y1 + dx * farHalf,
    x0 - dy * half,
    y0 + dx * half,
  );
}

/**
 * Whether the lane from `from` to `to` along it can be on the screen, with
 * what stands on it up to `high`.
 */
export function laneInView(
  scene: Phaser.Scene,
  l: Lane,
  from: number,
  to: number,
  high = 0,
) {
  const middle = onLane(l, (from + to) / 2, 0),
    long = Math.abs(to - from) / 2,
    dx = Math.abs(l.dx),
    dy = Math.abs(l.dy),
    wide = dx * long + dy * l.half,
    deep = dy * long + dx * l.half;
  return inView(
    scene,
    middle.x - wide,
    middle.y - deep - high,
    middle.x + wide,
    middle.y + deep,
  );
}
