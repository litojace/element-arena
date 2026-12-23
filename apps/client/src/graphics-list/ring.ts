import type Phaser from "phaser";
import { roundTable } from "./paths";
import { quad, type ShapePipeline } from "./vertices";

type Matrix = Phaser.GameObjects.Components.TransformMatrix;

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
  { a, b, c, d, e, f }: Matrix,
) {
  const round = roundTable(points),
    tint = pipeline.strokeTint,
    corner = (i: number) => {
      const at = (i % points) * 2;
      return { x: halfWidth * round[at], y: halfHeight * round[at + 1] };
    };
  let here = corner(0),
    before = across(corner(points - 1), here);
  // The edge the last quad ended on: its outer corner, then its inner.
  let ox = 0,
    oy = 0,
    ix = 0,
    iy = 0;
  for (let i = 0; i <= points; i++) {
    const next = corner(i + 1),
      after = across(here, next),
      mx = before.x + after.x,
      my = before.y + after.y,
      out = lineWidth / (mx * mx + my * my || 1),
      ox1 = x + here.x + mx * out,
      oy1 = y + here.y + my * out,
      ix1 = x + here.x - mx * out,
      iy1 = y + here.y - my * out;
    if (i)
      quad(
        pipeline,
        tint,
        ox * a + oy * c + e,
        ox * b + oy * d + f,
        ix * a + iy * c + e,
        ix * b + iy * d + f,
        ix1 * a + iy1 * c + e,
        ix1 * b + iy1 * d + f,
        ox1 * a + oy1 * c + e,
        ox1 * b + oy1 * d + f,
      );
    ox = ox1;
    oy = oy1;
    ix = ix1;
    iy = iy1;
    here = next;
    before = after;
  }
}

/** One long, square to the way from p to q, outwards. */
function across(p: { x: number; y: number }, q: { x: number; y: number }) {
  const dx = q.x - p.x,
    dy = q.y - p.y,
    long = Math.sqrt(dx * dx + dy * dy) || 1;
  return { x: dy / long, y: -dx / long };
}
