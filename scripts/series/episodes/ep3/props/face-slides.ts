/**
 * A figure that turns by degrees: the rig has a front and a side and nothing
 * between, so what is on its head (eyes, snout, cap) slides round toward the
 * side it turns to, as on a ball, while the head's own outline stays; its coat's
 * front slides a little too.
 */
import { penOnHead } from "./on-sheet";
import type { DrawsOn } from "../cast/roof-actors";

/** Where the round thing is from its holder's neck, and how wide and high it
 *  is from its middle, in rig units; `slides` is the most of its width that its
 *  middle moves. */
interface Round {
  up: number;
  wide: number;
  high: number;
  slides: number;
}
const HEAD: Round = { up: 21, wide: 30, high: 32, slides: 0.42 },
  COAT: Round = { up: -12, wide: 17, high: 15, slides: 0.3 };

/** How far what is at (x, y) has slid, as a share of the most: all of it in the
 *  middle and nothing at the edge, where -1 and 1 are. */
export const slidAt = (x: number, y: number) =>
  Math.max(0, 1 - x * x - y * y) ** 1.5;

/** Where a picture's (x, y) comes from, mixed of the four pixels there. */
function sample(
  from: ImageData,
  x: number,
  y: number,
  into: Uint8ClampedArray,
  at: number,
) {
  const left = Math.max(0, Math.min(from.width - 2, Math.floor(x))),
    share = Math.max(0, Math.min(1, x - left)),
    i = 4 * (y * from.width + left),
    [a, b] = [(1 - share) * from.data[i + 3], share * from.data[i + 7]],
    alpha = a + b;
  for (let n = 0; n < 3; n++)
    into[at + n] = alpha
      ? (a * from.data[i + n] + b * from.data[i + 4 + n]) / alpha
      : 0;
  into[at + 3] = alpha;
}
function slide(
  c: CanvasRenderingContext2D,
  { x, y, wide, high }: { x: number; y: number; wide: number; high: number },
  by: number,
) {
  const [left, top] = [Math.floor(x - wide), Math.floor(y - high)],
    [w, h] = [Math.ceil(2 * wide), Math.ceil(2 * high)],
    was = c.getImageData(left, top, w, h),
    now = c.createImageData(w, h);
  for (let py = 0; py < h; py++)
    for (let px = 0; px < w; px++) {
      const slid = by * slidAt((left + px - x) / wide, (top + py - y) / high);
      sample(was, px - slid, py, now.data, 4 * (py * w + px));
    }
  c.putImageData(now, left, top);
}

/** All that is drawn of it so far, turned `by` (-1 to 1) to the picture's left
 *  or right. */
export const faceSlides =
  (by: number): DrawsOn =>
  (on) => {
    if (!by) return;
    const unit = on.studio.sizeOf(on.p);
    for (const { up, wide, high, slides } of [COAT, HEAD]) {
      on.c.save();
      const pen = penOnHead(on);
      pen.translate(0, -up);
      const { e: x, f: y } = pen.getTransform();
      on.c.restore();
      slide(
        on.c,
        { x, y, wide: wide * unit, high: high * unit },
        by * slides * wide * unit,
      );
    }
  };
