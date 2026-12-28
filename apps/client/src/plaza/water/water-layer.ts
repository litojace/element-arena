/**
 * Water put together on a small canvas of its own, a set number of times a
 * second, and laid on the scene as one picture: a frame then paints the
 * water once, however many pieces and frames of a loop are in it.
 */
import { canvas2d } from "../../app/canvas2d";

/** `rate`: how many times a second it is painted anew. */
export function createWaterLayer(what: string, rate: number) {
  let cv: HTMLCanvasElement | null = null,
    at = -1,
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
    ) {
      const w = Math.ceil(box.w * scale),
        h = Math.ceil(box.h * scale),
        want = `${w}x${h}:${of}`;
      cv ??= document.createElement("canvas");
      if (key !== want || Math.abs(time - at) >= 1 / (rate + 1)) {
        const q = canvas2d(cv, what);
        if (cv.width !== w || cv.height !== h) {
          cv.width = w;
          cv.height = h;
        }
        q.setTransform(1, 0, 0, 1, 0, 0);
        q.clearRect(0, 0, w, h);
        q.setTransform(w / box.w, 0, 0, h / box.h, 0, 0);
        q.globalAlpha = 1;
        q.imageSmoothingQuality = "low";
        draw(q);
        at = time;
        key = want;
      }
      // Water is soft already: plain smoothing looks the same and costs a
      // fraction of the fine one on a picture this big.
      const fine = g.imageSmoothingQuality;
      g.imageSmoothingQuality = "low";
      g.drawImage(cv, box.x, box.y, box.w, box.h);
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
