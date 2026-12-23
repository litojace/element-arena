// A wide ring laid on the floor. Phaser strokes a circle as thick lines, end
// over end: see-through, each joint shows as a dark seam across the ring. This
// one is cut into pieces that meet and never lie on each other.
import type Phaser from "phaser";
import { TAU } from "./motion";

/** One piece for each stretch this long at its outer edge (px). */
const PIECE = 22,
  LEAST = 20,
  MOST = 96;
/** From `middle - wide / 2` to `middle + wide / 2` (px) round (x, y). */
export function drawBand(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  middle: number,
  wide: number,
  color: number,
  alpha: number,
) {
  const inner = Math.max(0, middle - wide / 2),
    outer = middle + wide / 2,
    pieces = Math.min(MOST, Math.max(LEAST, Math.ceil((outer * TAU) / PIECE)));
  g.fillStyle(color, alpha);
  let c = 1,
    s = 0;
  for (let i = 1; i <= pieces; i++) {
    const a = (i / pieces) * TAU,
      nc = Math.cos(a),
      ns = Math.sin(a),
      ax = x + c * outer,
      ay = y + s * outer,
      bx = x + nc * inner,
      by = y + ns * inner;
    g.fillTriangle(ax, ay, x + nc * outer, y + ns * outer, bx, by);
    if (inner) g.fillTriangle(ax, ay, bx, by, x + c * inner, y + s * inner);
    c = nc;
    s = ns;
  }
}
