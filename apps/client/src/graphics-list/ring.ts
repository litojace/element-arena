import type Phaser from "phaser";
import { roundTable } from "./paths";
import { fillBand, type ShapePipeline } from "./vertices";

type Matrix = Phaser.GameObjects.Components.TransformMatrix;

/** The ring's outer corner and its inner one at each point, written over. */
let corners = new Float64Array(4 * 101);

/**
 * Stroke an ellipse of `points` points: a quad for each side, where a stroked
 * path takes two, the side and the joint to the next, which lie on each other.
 * Here neighbours meet on one edge, so nothing is painted twice.
 */
export function strokeRing(
  pipeline: ShapePipeline,
  x: number,
  y: number,
  halfWidth: number,
  halfHeight: number,
  points: number,
  lineWidth: number,
  matrix: Matrix,
) {
  const round = roundTable(points);
  if (corners.length < (points + 1) * 4)
    corners = new Float64Array((points + 1) * 4);
  const last = (points - 1) * 2;
  let hx = halfWidth * round[0],
    hy = halfHeight * round[1],
    // One long, square to the way into this corner, outwards.
    dx = hx - halfWidth * round[last],
    dy = hy - halfHeight * round[last + 1],
    long = Math.sqrt(dx * dx + dy * dy) || 1,
    bx = dy / long,
    by = -dx / long;
  for (let i = 0; i <= points; i++) {
    const at = ((i + 1) % points) * 2,
      nx = halfWidth * round[at],
      ny = halfHeight * round[at + 1];
    dx = nx - hx;
    dy = ny - hy;
    long = Math.sqrt(dx * dx + dy * dy) || 1;
    // The same, square to the way out of it.
    const ax = dy / long,
      ay = -dx / long,
      mx = bx + ax,
      my = by + ay,
      out = lineWidth / (mx * mx + my * my || 1);
    corners[i * 4] = x + hx + mx * out;
    corners[i * 4 + 1] = y + hy + my * out;
    corners[i * 4 + 2] = x + hx - mx * out;
    corners[i * 4 + 3] = y + hy - my * out;
    hx = nx;
    hy = ny;
    bx = ax;
    by = ay;
  }
  fillBand(pipeline, corners, 0, points + 1, matrix, pipeline.strokeTint);
}
