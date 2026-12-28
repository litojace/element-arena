/**
 * Water put together on a small canvas of its own, a set number of times a
 * second, and laid on the scene as one picture: a frame then paints the
 * water once, however many pieces and frames of a loop are in it.
 */
import { canvas2d } from "../../app/canvas2d";

/**
 * `rate`: how many times a second it is painted anew. `stripes`: in how many
 * parts, one after another, so no single frame carries a whole painting.
 */
export function createWaterLayer(what: string, rate: number, stripes = 1) {
  let cv: HTMLCanvasElement | null = null,
    at = -1,
    next = 0,
    key = "";
  return {
    /** Lay it on `g` over the box, painted again when it is due. `draw`
     * works in the box's own units, from its top left corner. */
    lay(
      g: CanvasRenderingContext2D,
      box: { x: number; y: number; w: number; h: number },
      /** Its pixels for one unit of the box. */
      scale: number,
      time: number,
      /** What else it hangs on: painted anew when this changes. */
      of: string,
      draw: (q: CanvasRenderingContext2D) => void,
      /** Its pixels lie one to one on the screen's: a plain copy. */
      exact = false,
    ) {
      const w = Math.ceil(box.w * scale),
        h = Math.ceil(box.h * scale),
        want = `${w}x${h}:${of}`,
        fresh = key !== want;
      cv ??= document.createElement("canvas");
      if (fresh || Math.abs(time - at) >= 1 / (rate * stripes + 1)) {
        const q = canvas2d(cv, what);
        if (cv.width !== w || cv.height !== h) {
          cv.width = w;
          cv.height = h;
        }
        const top = fresh ? 0 : Math.floor((h * next) / stripes),
          end = fresh ? h : Math.floor((h * (next + 1)) / stripes);
        q.save();
        q.clearRect(0, top, w, end - top);
        q.beginPath();
        q.rect(0, top, w, end - top);
        q.clip();
        q.scale(w / box.w, h / box.h);
        q.imageSmoothingQuality = "low";
        draw(q);
        q.restore();
        next = (next + 1) % stripes;
        at = time;
        key = want;
      }
      // Water is soft already: plain smoothing looks the same and costs a
      // fraction of the fine one on a picture this big.
      const fine = g.imageSmoothingQuality;
      g.imageSmoothingQuality = "low";
      g.imageSmoothingEnabled = !exact;
      if (exact) g.drawImage(cv, box.x, box.y, w / scale, h / scale);
      else g.drawImage(cv, box.x, box.y, box.w, box.h);
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = fine;
    },
    /** Let its canvas go. */
    release() {
      if (cv) cv.width = cv.height = 0;
      cv = null;
      key = "";
    },
  };
}
