/** The grass out of doors, further down than the comic painted it, and what
 *  lies in it: the same at every place along their road. */
import { FRAME as VALE_FRAME } from "../../../apps/client/src/story/comic/scenery/vale-frame";
import { verge } from "../../../apps/client/src/story/comic/scenery/paint/vale-ground";
import { rock } from "../../../apps/client/src/story/comic/scenery/paint/vale-props";
import { newCanvas } from "../engine/paint";
import { LOWEST } from "./land";

/** The grass from `y` to the pictures' foot, over and over below it, every
 *  other time upside down so that no seam shows. */
export function growGrass(
  c: CanvasRenderingContext2D,
  y: number,
  { x, w }: { x: number; w: number },
  dense: number,
  foot: number = LOWEST,
) {
  const strip = VALE_FRAME.h - y;
  const { canvas, c: copy } = newCanvas(w * dense, strip * dense);
  copy.drawImage(c.canvas, 0, -y * dense);
  for (let i = 0; VALE_FRAME.h + i * strip < foot; i++) {
    c.save();
    c.translate(x, VALE_FRAME.h + (i + (i % 2 ? 0 : 1)) * strip);
    c.scale(1, i % 2 ? 1 : -1);
    // A hair taller than its place, so no line of nothing shows between.
    c.drawImage(canvas, 0, -0.6, w, strip + 1.2);
    c.restore();
  }
}
/** The comic's rock for a camera that comes this much closer than the comic's:
 *  its stone is painted that much finer, in the same shape and shades. */
const FINER = 3;
export function fineRock(
  c: CanvasRenderingContext2D,
  ...[x, y, half, seed]: [x: number, y: number, half: number, seed: number]
) {
  c.save();
  c.scale(1 / FINER, 1 / FINER);
  rock(c, x * FINER, y * FINER, half * FINER, seed);
  c.restore();
}
/** The comic's bed of flowers goes this far down. */
const BED = 84;
/** Flowers over all of that grass, bed under bed. */
export function sowFlowers(c: CanvasRenderingContext2D, foot: number = LOWEST) {
  for (let i = 0; VALE_FRAME.h + (i - 1) * BED < foot - BED / 2; i++) {
    c.save();
    c.translate(-i * 137, i * BED);
    verge(c);
    c.restore();
  }
}
