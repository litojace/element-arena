/**
 * Something drawn larger beside the picture, then put in it at its own size.
 * A flat picture seen aslant needs it: drawn straight, whole rows of its pixels
 * are skipped and its thin lines come out as dashes.
 */
import { newCanvas } from "./paint";
import type { Point } from "./perspective";

const TIMES = 4;

/** `draw`, all of it within those corners, in the context's own units. */
export function drawFiner(
  c: CanvasRenderingContext2D,
  corners: readonly Point[],
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const at = c.getTransform(),
    spots = corners.map(([x, y]) => at.transformPoint({ x, y })),
    xs = spots.map(({ x }) => x),
    ys = spots.map(({ y }) => y),
    left = Math.floor(Math.max(0, Math.min(...xs)) - 1),
    top = Math.floor(Math.max(0, Math.min(...ys)) - 1),
    wide = Math.ceil(Math.min(c.canvas.width, Math.max(...xs)) + 1) - left,
    high = Math.ceil(Math.min(c.canvas.height, Math.max(...ys)) + 1) - top;
  // (All of it is outside the picture.)
  if (wide <= 2 || high <= 2) return;
  const { canvas, c: fine } = newCanvas(wide * TIMES, high * TIMES);
  fine.setTransform(
    new DOMMatrix().scale(TIMES).translate(-left, -top).multiply(at),
  );
  draw(fine);
  c.save();
  c.resetTransform();
  c.imageSmoothingQuality = "high";
  c.drawImage(canvas, left, top, wide, high);
  c.restore();
}
