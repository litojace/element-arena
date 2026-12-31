/** How far the graphics chip draws the room's long surfaces from where the lens
 *  has them: what is off by turns trembles as the lens moves. */
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { cutToPicture } from "./cut-to-picture";
import type { Lens } from "./lens";
import { cornersOnChip, type Surface, type Surfaces } from "./surfaces";

/** A line's ends smear over a pixel or two: a surface that shows less than this,
 *  in pixels, is not measured. */
const TOO_SMALL = 400;
const NO_LIGHT = { dusk: [1, 1, 1], bright: 0, lights: [] } as const;
const solid = () => {
  const { canvas, c } = newCanvas(8, 8);
  c.fillRect(0, 0, 8, 8);
  return canvas;
};

export interface OffLine {
  /** Which of the room's pictures, by its place among them. */
  nth: number;
  /** Pixels its worst line is off, square to that line. */
  by: number;
  x: number;
  y: number;
}
const alphas = (c: CanvasRenderingContext2D) =>
  c.getImageData(0, 0, FRAME.width, FRAME.height).data;

/** What differs less than this at a pixel is how two painters smooth a line. */
const SMOOTHING = 0.12;

/** Each pixel's share of a shift, summed along its unbroken run: `step` is 1
 *  along the rows, the picture's width down the columns. */
function runs(off: Float32Array, step: number) {
  const sums = new Float32Array(off.length);
  for (let i = 0; i < off.length; i += 1) {
    const starts = off[i] && !(i >= step && off[i - step]);
    if (!starts) continue;
    let sum = 0,
      end = i;
    for (; end < off.length && off[end]; end += step) sum += off[end];
    for (let k = i; k < end; k += step) sums[k] = sum;
  }
  return sums;
}
/** How far the line that moved most did, square to it: of the way along the row
 *  and the way down the column, the shorter. */
function worst(a: Uint8ClampedArray, b: Uint8ClampedArray) {
  const off = new Float32Array(FRAME.width * FRAME.height);
  let covered = 0;
  for (let i = 0; i < off.length; i += 1) {
    const by = Math.abs(a[i * 4 + 3] - b[i * 4 + 3]) / 255;
    covered += b[i * 4 + 3] / 255;
    off[i] = by > SMOOTHING ? by : 0;
  }
  const along = runs(off, 1),
    down = runs(off, FRAME.width);
  let most = 0,
    at = 0;
  for (let i = 0; i < off.length; i += 1) {
    const by = Math.min(along[i], down[i]);
    if (by > most) [most, at] = [by, i];
  }
  return {
    ...{ covered, by: most },
    ...{ x: at % FRAME.width, y: Math.floor(at / FRAME.width) },
  };
}

/** Of the pictures the room itself is laid from, those that run on far out of
 *  the picture. */
export function offTheirLines(
  surfaces: Surfaces,
  lens: Lens,
  pictures: readonly Surface[],
): OffLine[] {
  const chip = newCanvas(FRAME.width, FRAME.height),
    drawn = newCanvas(FRAME.width, FRAME.height),
    art = solid();
  return pictures.flatMap((it, nth) => {
    const whole = cornersOnChip(lens, it),
      cut = cutToPicture(whole);
    if (cut === whole || !cut.length) return [];
    chip.c.clearRect(0, 0, FRAME.width, FRAME.height);
    drawn.c.clearRect(0, 0, FRAME.width, FRAME.height);
    surfaces.lay(chip.c, lens, [{ corners: it.corners, art }], NO_LIGHT);
    drawn.c.beginPath();
    for (const [x, y, , w] of cut)
      drawn.c.lineTo(
        ((x / w + 1) / 2) * FRAME.width,
        ((1 - y / w) / 2) * FRAME.height,
      );
    drawn.c.fill();
    const { covered, ...off } = worst(alphas(chip.c), alphas(drawn.c));
    return covered < TOO_SMALL ? [] : [{ nth, ...off }];
  });
}
