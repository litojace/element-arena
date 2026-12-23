// A wide ring laid on the floor. Phaser strokes a circle as thick lines, end
// over end: see-through, each joint shows as a dark seam across the ring. This
// one is cut into pieces that meet and never lie on each other, and leaves
// out those that are off screen: most of a ring that has run far. It is also
// far lighter: a stroked line has a joint at each of its points.
import { TAU } from "./motion";
import { sidesOf } from "./round";
import type { Stage } from "./stage";

/** Its edge may stray this far from a true circle (px): under a screen's own. */
const STRAY = 0.5,
  LEAST = 20;
/** From `middle - wide / 2` to `middle + wide / 2` (px) round (x, y). */
export function drawBand(
  stage: Pick<Stage, "fx" | "sees">,
  x: number,
  y: number,
  middle: number,
  wide: number,
  color: number,
  alpha: number,
  /** The floor layer it goes on. */
  g = stage.fx.floorSolid,
) {
  const inner = Math.max(0, middle - wide / 2),
    outer = middle + wide / 2,
    mid = (inner + outer) / 2,
    pieces = Math.max(LEAST, sidesOf(outer, TAU, STRAY)),
    // From the middle of a piece to its farthest corner, and a little over.
    reach = (outer - inner) / 2 + (outer * TAU) / pieces / 2 + 2;
  g.fillStyle(color, alpha);
  let c = 1,
    s = 0;
  for (let i = 1; i <= pieces; i++) {
    const a = (i / pieces) * TAU,
      nc = Math.cos(a),
      ns = Math.sin(a),
      half = a - Math.PI / pieces;
    if (stage.sees(x + Math.cos(half) * mid, y + Math.sin(half) * mid, reach)) {
      const ax = x + c * outer,
        ay = y + s * outer,
        bx = x + nc * inner,
        by = y + ns * inner;
      g.fillTriangle(ax, ay, x + nc * outer, y + ns * outer, bx, by);
      if (inner) g.fillTriangle(ax, ay, bx, by, x + c * inner, y + s * inner);
    }
    c = nc;
    s = ns;
  }
}
