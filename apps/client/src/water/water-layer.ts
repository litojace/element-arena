/**
 * Water put together on a canvas of its own, a set number of times a second,
 * and laid on the scene as one picture: a frame then paints the water once,
 * however many pieces and frames of a loop are in it.
 */
import { canvas2d } from "../app/canvas2d";

type G = CanvasRenderingContext2D;
interface LayerOptions {
  /** Its name, for an error. */
  what: string;
  /** In how many parts, one after another, so no single frame carries a
   * whole painting. */
  stripes: number;
  /** No clear pixel in it, and its pixels lie one to one on the screen's:
   * laying it is a plain copy, not a blend. */
  opaque?: boolean;
}
/** Where it lies on the scene and how finely it is painted. */
export interface LayerPlace {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Its pixels for one unit of the box. */
  scale: number;
  /** How many times a second it is painted anew. */
  rate: number;
}

export function createWaterLayer({
  what,
  stripes,
  opaque = false,
}: LayerOptions) {
  /** An opaque layer keeps each stripe on a canvas of its own: a browser
   * copies a whole canvas when one just shown is painted on, so only the
   * stripe painted this frame is. (A scaled one would show the seams.) */
  const canvases = opaque ? stripes : 1,
    parts: HTMLCanvasElement[] = [];
  let size = "",
    at = -1,
    next = 0;
  /** The first pixel row of part `i` of `n`. */
  const row = (h: number, i: number, n: number) => Math.floor((h * i) / n);

  /** Paint stripe `i` of a layer `w` x `h` pixels large. */
  function paint(
    i: number,
    { w, h }: { w: number; h: number },
    scale: number,
    draw: (q: G) => void,
  ) {
    const top = row(h, i, stripes),
      tall = row(h, i + 1, stripes) - top,
      q = canvas2d(parts[opaque ? i : 0], what, { alpha: !opaque });
    q.save();
    if (opaque) q.translate(0, -top);
    else q.clearRect(0, top, w, tall);
    q.beginPath();
    q.rect(0, top, w, tall);
    q.clip();
    q.scale(scale, scale);
    q.imageSmoothingQuality = "low";
    draw(q);
    q.restore();
  }

  /** Paint it for this moment if it is due: a stripe, or all of it when it
   * is new or of another size. `draw` works in the box's units, from its
   * top left corner. */
  function ready(place: LayerPlace, time: number, draw: (q: G) => void) {
    const w = Math.ceil(place.w * place.scale),
      h = Math.ceil(place.h * place.scale),
      want = `${w}x${h}`,
      fresh = size !== want,
      stripe = (i: number) => paint(i, { w, h }, place.scale, draw);
    // A little under the time between two stripes, so a screen's own beat
    // never skips one.
    if (!fresh && Math.abs(time - at) < 1 / (place.rate * stripes + 1)) return;
    if (fresh) {
      for (let i = 0; i < canvases; i++) {
        const cv = (parts[i] ??= document.createElement("canvas"));
        cv.width = w;
        cv.height = row(h, i + 1, canvases) - row(h, i, canvases);
      }
      for (let i = 0; i < stripes; i++) stripe(i);
      size = want;
    } else stripe(next);
    next = (next + 1) % stripes;
    at = time;
  }

  return {
    ready,
    /** Lay it on `g`, painted first where it is due. */
    lay(g: G, place: LayerPlace, time: number, draw: (q: G) => void) {
      ready(place, time, draw);
      const { x, y, w, h, scale } = place,
        // Water is soft already: plain smoothing looks the same and costs a
        // fraction of the fine one on a picture this big.
        fine = g.imageSmoothingQuality;
      g.imageSmoothingQuality = "low";
      g.imageSmoothingEnabled = !opaque;
      if (opaque) {
        let down = y;
        for (const cv of parts) {
          g.drawImage(cv, x, down, cv.width / scale, cv.height / scale);
          down += cv.height / scale;
        }
      } else g.drawImage(parts[0], x, y, w, h);
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = fine;
    },
    /** Let its canvases go. */
    release() {
      for (const cv of parts) cv.width = cv.height = 0;
      parts.length = 0;
      size = "";
    },
  };
}
