/**
 * Water put together on canvases of its own, a set number of times a second,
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

/** The rows a painting is for, in the box's units from its top. */
export interface Rows {
  top: number;
  end: number;
}
type Draw = (q: G, rows: Rows) => void;

/** How many rows a scaled layer's parts reach under the next one, so the
 * scene never shows through where two meet. */
const LAP = 2;

export function createWaterLayer({
  what,
  stripes,
  opaque = false,
}: LayerOptions) {
  /** Each stripe on a canvas of its own: a browser copies a whole canvas
   * when one just shown is painted on, so only this frame's stripe is. */
  const parts: HTMLCanvasElement[] = [],
    lap = opaque ? 0 : LAP;
  let size = "",
    at = -1,
    next = 0;
  /** The first pixel row of stripe `i`. */
  const row = (h: number, i: number) => Math.floor((h * i) / stripes);

  /** Paint stripe `i` of a layer `h` pixels tall. */
  function paint(i: number, h: number, scale: number, draw: Draw) {
    const cv = parts[i],
      q = canvas2d(cv, what, { alpha: !opaque });
    q.save();
    if (!opaque) q.clearRect(0, 0, cv.width, cv.height);
    q.translate(0, -row(h, i));
    q.scale(scale, scale);
    q.imageSmoothingQuality = "low";
    const top = row(h, i) / scale;
    draw(q, { top, end: top + cv.height / scale });
    q.restore();
  }

  /** Paint it for this moment if it is due: a stripe, or all of it when it
   * is new or of another size. `draw` works in the box's units, from its
   * top left corner. */
  function ready(place: LayerPlace, time: number, draw: Draw) {
    const w = Math.ceil(place.w * place.scale),
      h = Math.ceil(place.h * place.scale),
      want = `${w}x${h}`,
      fresh = size !== want,
      stripe = (i: number) => paint(i, h, place.scale, draw);
    // The stripes that have come due: one a frame at 60 frames a second, two
    // at 30, so the water goes as smoothly on a slower phone.
    const beat = 1 / (place.rate * stripes),
      due = Math.min(stripes, Math.floor(Math.abs(time - at) / beat + 0.3));
    if (!fresh && !due) return;
    if (fresh) {
      for (let i = 0; i < stripes; i++) {
        const cv = (parts[i] ??= document.createElement("canvas"));
        cv.width = w;
        cv.height = row(h, i + 1) - row(h, i) + lap;
      }
      for (let i = 0; i < stripes; i++) stripe(i);
      size = want;
    } else
      for (let i = 0; i < due; i++) {
        stripe(next);
        next = (next + 1) % stripes;
      }
    at = time;
  }

  return {
    ready,
    /** Lay it on `g`, painted first where it is due. */
    lay(g: G, place: LayerPlace, time: number, draw: Draw) {
      ready(place, time, draw);
      const { x, y, scale } = place,
        // Water is soft already: plain smoothing looks the same and costs a
        // fraction of the fine one on a picture this big.
        fine = g.imageSmoothingQuality;
      g.imageSmoothingQuality = "low";
      g.imageSmoothingEnabled = !opaque;
      let top = 0;
      for (const cv of parts) {
        g.drawImage(
          cv,
          x,
          y + top / scale,
          cv.width / scale,
          cv.height / scale,
        );
        top += cv.height - lap;
      }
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
