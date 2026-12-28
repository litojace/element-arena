/**
 * Water that is a loop of pictures melting into one another, on canvases of
 * its own. Each picture is painted once, a stripe at a time, before its turn
 * comes; then every frame lays two of them, the next one coming in over the
 * last. So the water moves a little in every frame and costs little to paint.
 *
 * For what stays in place and changes slowly (the swell, light on the
 * bottom). What travels, like a ring, is drawn over it live.
 */
import { canvas2d } from "../app/canvas2d";
import type { Rows } from "./water-layer";

type G = CanvasRenderingContext2D;
export interface MeltingPlace {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Its pixels for one unit of the box. */
  scale: number;
}
/** Paint the water of one moment (seconds) in the box's units, from its top
 * left corner. Only `rows` are kept. */
type Draw = (q: G, moment: number, rows: Rows) => void;
interface Picture {
  cv: HTMLCanvasElement;
  /** Which moment it shows, in steps. */
  step: number;
  /** How many of its stripes are painted. */
  done: number;
}

export function createMeltingLayer({
  what,
  stripes,
  seconds,
  within,
}: {
  /** Its name, for an error. */
  what: string;
  /** In how many parts a picture is painted. */
  stripes: number;
  /** From one picture to the next. */
  seconds: number;
  /** The path, on the scene, that the pictures fill: only inside it does one
   * melt into the next, or the soft edge would grow and shrink. Left out
   * where they are opaque to their corners. */
  within?: (g: G) => void;
}) {
  const pictures: Picture[] = [];
  let size = "";

  /** Paint picture `p` on until `upTo` of its stripes are there. */
  function paint(p: Picture, upTo: number, scale: number, draw: Draw) {
    if (p.done >= upTo) return;
    const { width: w, height: h } = p.cv,
      row = (i: number) => Math.floor((h * i) / stripes),
      top = row(p.done),
      end = row(upTo),
      q = canvas2d(p.cv, what);
    q.save();
    q.clearRect(0, top, w, end - top);
    q.beginPath();
    q.rect(0, top, w, end - top);
    q.clip();
    q.scale(scale, scale);
    q.imageSmoothingQuality = "low";
    draw(q, p.step * seconds, { top: top / scale, end: end / scale });
    q.restore();
    p.done = upTo;
  }

  /** The picture of a step, taking the canvas of one that is over. */
  function pictureOf(step: number, now: number): Picture {
    const have = pictures.find((p) => p.step === step);
    if (have) return have;
    const over = pictures.find((p) => p.step < now || p.step > now + 2)!;
    over.step = step;
    over.done = 0;
    return over;
  }

  /** Have what `time` shows painted: this picture, the next one, and the
   * one after as far as it should be by now. */
  function ready(place: MeltingPlace, time: number, draw: Draw) {
    const w = Math.ceil(place.w * place.scale),
      h = Math.ceil(place.h * place.scale),
      want = `${w}x${h}`;
    if (size !== want) {
      for (let i = 0; i < 3; i++) {
        const cv = pictures[i]?.cv ?? document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        pictures[i] = { cv, step: -Infinity, done: 0 };
      }
      size = want;
    }
    const at = time / seconds,
      now = Math.floor(at),
      k = at - now,
      [from, to, after] = [0, 1, 2].map((i) => pictureOf(now + i, now));
    paint(from, stripes, place.scale, draw);
    paint(to, stripes, place.scale, draw);
    paint(after, Math.floor(k * (stripes + 1)), place.scale, draw);
    return { from, to, k };
  }

  return {
    /** Lay the water of this moment on `g`. */
    lay(g: G, place: MeltingPlace, time: number, draw: Draw) {
      const { from, to, k } = ready(place, time, draw),
        { x, y, w, h } = place;
      g.save();
      // Water is soft already: plain smoothing looks the same and costs a
      // fraction of the fine one on a picture this big.
      g.imageSmoothingQuality = "low";
      g.drawImage(from.cv, x, y, w, h);
      if (within) {
        g.beginPath();
        within(g);
        g.clip();
      }
      g.globalAlpha *= k;
      g.drawImage(to.cv, x, y, w, h);
      g.restore();
    },
    /** Let its canvases go. */
    release() {
      for (const { cv } of pictures) cv.width = cv.height = 0;
      pictures.length = 0;
      size = "";
    },
  };
}
