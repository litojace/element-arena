/** What of a piece of the picture is still as it was drawn, spot by spot: the
 *  rest is behind what was laid over it since. */
import { newCanvas } from "./paint";

/** A piece of the picture, in its own pixels. */
export interface Piece {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Once a pixel's three colors have changed by so much together, it is hidden.
 *  (Little: a pale cheek before a pale flame is all but its color.) */
const HIDDEN = 6;

/** How much of each pixel is seen, 0 to 255, given how much `were` before what
 *  changed it from `was` to `is`: what was hidden stays so. */
export function stillSeen(
  were: Uint8ClampedArray,
  was: Uint8ClampedArray,
  is: Uint8ClampedArray,
): Uint8ClampedArray {
  return were.map((seen, i) => {
    const at = 4 * i,
      off =
        Math.abs(is[at] - was[at]) +
        Math.abs(is[at + 1] - was[at + 1]) +
        Math.abs(is[at + 2] - was[at + 2]);
    return Math.min(seen, 255 * (1 - off / HIDDEN));
  });
}

/** Watches a piece of `over` from now on, at `dense` pixels to one of its. */
export function watchPiece(
  over: CanvasRenderingContext2D,
  { x, y, w, h }: Piece,
  dense: number,
) {
  const wide = Math.max(1, Math.round(w * dense)),
    tall = Math.max(1, Math.round(h * dense)),
    { c } = newCanvas(wide, tall);
  const look = () => {
    c.clearRect(0, 0, wide, tall);
    c.drawImage(over.canvas, x, y, w, h, 0, 0, wide, tall);
    return c.getImageData(0, 0, wide, tall).data;
  };
  let was = look(),
    seen: Uint8ClampedArray = new Uint8ClampedArray(wide * tall).fill(255);
  return {
    /** Leaves of what is drawn on `to`, a canvas of this piece, only what lies on
     *  a spot that is still seen. */
    cutTo(to: CanvasRenderingContext2D) {
      seen = stillSeen(seen, was, look());
      const mask = newCanvas(wide, tall),
        dots = mask.c.createImageData(wide, tall);
      seen.forEach((much, i) => (dots.data[4 * i + 3] = much));
      mask.c.putImageData(dots, 0, 0);
      to.save();
      to.setTransform(1, 0, 0, 1, 0, 0);
      to.globalCompositeOperation = "destination-in";
      to.drawImage(mask.canvas, 0, 0, to.canvas.width, to.canvas.height);
      to.restore();
    },
    /** A shade went over the whole picture: that hides nothing. */
    shaded() {
      was = look();
    },
  };
}
export type Watch = ReturnType<typeof watchPiece>;
