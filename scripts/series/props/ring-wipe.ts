/** One picture opens in another as a ring opens on water: inside it is what
 *  comes next, and at its rim both bend. */
import { FRAME } from "../engine/camera";
import { newCanvas } from "../engine/paint";
import { clamp, ease, mix } from "../engine/time";
import { drawRipple, ovalAt, type Ripple } from "./ripple";

export interface Opening {
  /** Where it opens, in frame pixels, and how flat it lies at first. */
  at: { x: number; y: number };
  lying: number;
}
const RIM = 120;

export function createRingWipe({ at, lying }: Opening) {
  const next = newCanvas(FRAME.width, FRAME.height);
  const furthest = Math.hypot(
    Math.max(at.x, FRAME.width - at.x),
    Math.max(at.y, FRAME.height - at.y),
  );
  /** `k`: how far it is open, 0 to 1. `drawLast` draws the picture that goes
   *  over the one that is on `c`. */
  return (c: CanvasRenderingContext2D, k: number, drawLast: () => void) => {
    if (k >= 1) return;
    next.c.drawImage(c.canvas, 0, 0);
    drawLast();
    const shows = ease(k, 0, 0.12);
    const ring: Ripple = {
      at,
      // It stands up to us as it comes.
      flat: mix(lying, 1, ease(k, 0.1, 0.85)),
      out: (furthest + RIM) * clamp(k) ** 1.5,
      wide: RIM,
      waves: 1.5,
      pushes: { x: -11, y: -11 },
      light: 0.42,
      shade: 0.22,
      thins: true,
    };
    const drawNext = () => c.drawImage(next.canvas, 0, 0);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = shows;
    c.save();
    c.clip(ovalAt(ring, ring.out - RIM));
    drawNext();
    c.restore();
    drawRipple(c, ring, drawNext);
    c.restore();
  };
}
