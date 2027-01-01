/** How far the graphics chip draws the room's long surfaces from where the lens
 *  has them: what is off by turns trembles as the lens moves. */
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { cutToPicture } from "./cut-to-picture";
import type { Lens, Place } from "./lens";
import {
  cornersOnChip,
  type Corners,
  type Surface,
  type Surfaces,
} from "./surfaces";

/** A line's ends smear over a pixel or two: a surface that shows less than this,
 *  in pixels, is not measured. */
const TOO_SMALL = 400;
const NO_LIGHT = { dusk: [1, 1, 1], bright: 0, lights: [] } as const;
const ART = 1024;
/** A painting that is dark but for a rim of this share of it. */
const darkWithin = (rim: number) => {
  const { canvas, c } = newCanvas(ART, ART);
  c.fillRect(ART * rim, ART * rim, ART * (1 - 2 * rim), ART * (1 - 2 * rim));
  return canvas;
};
/** What is measured of a surface: its own edge, and a line painted a little
 *  within it. The chip can hold the one still and let the other slide. */
const LINES = [
  { line: "edge", rim: 0 },
  { line: "painted line", rim: 1 / 64 },
] as const;
/** The corners of what is dark, in the room. */
const within = (corners: Corners, rim: number) =>
  corners.map((it, i): Place => {
    const across = corners[i ^ 1],
      down = corners[3 - i],
      moved = (of: "x" | "y" | "up") =>
        it[of] + rim * (across[of] - it[of] + down[of] - it[of]);
    return { x: moved("x"), y: moved("y"), up: moved("up") };
  }) as unknown as Corners;

export interface OffLine {
  /** Which of the room's pictures, by its place among them. */
  nth: number;
  line: (typeof LINES)[number]["line"];
  /** Pixels its worst line is off, square to that line. */
  by: number;
  x: number;
  y: number;
}
/** A picture that is read back again and again: kept off the chip. */
function readOften() {
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width: FRAME.width, height: FRAME.height });
  return { canvas, c: canvas.getContext("2d", { willReadFrequently: true })! };
}
const alphas = (c: CanvasRenderingContext2D) =>
  c.getImageData(0, 0, FRAME.width, FRAME.height).data;

/** What differs less than this at a pixel is how two painters smooth a line. */
const SMOOTHING = 0.12;
/** A blurred line is off by as much on both its sides, with so many pixels at
 *  most between them where it is right. */
const BLURS = 3;
/** So many pixels of a line are off by what is told: where two lines meet, a
 *  few are off along the whole of both. */
const OF_A_LINE = 24;

/** Each pixel's share of a shift, summed along its run: what is too much on one
 *  side of a line makes up for what is missing on its other. `step` is 1 along
 *  the rows, the picture's width down the columns. */
function runs(off: Float32Array, where: readonly number[], step: number) {
  const sums = new Float32Array(off.length),
    seen = new Uint8Array(off.length);
  for (const i of where) {
    if (seen[i]) continue;
    let sum = 0,
      last = i;
    for (let k = i; k < off.length && k <= last + BLURS * step; k += step)
      if (off[k]) [sum, last] = [sum + off[k], k];
    for (let k = i; k <= last; k += step)
      [sums[k], seen[k]] = [Math.abs(sum), 1];
  }
  return sums;
}
/** How far the line that moved most did, square to it: of the way along the row
 *  and the way down the column, the shorter. */
function worst(a: Uint8ClampedArray, b: Uint8ClampedArray) {
  const off = new Float32Array(FRAME.width * FRAME.height),
    where: number[] = [];
  let covered = 0;
  for (let i = 0; i < off.length; i += 1) {
    covered += b[i * 4 + 3] / 255;
    const by = (a[i * 4 + 3] - b[i * 4 + 3]) / 255;
    if (Math.abs(by) <= SMOOTHING) continue;
    off[i] = by;
    where.push(i);
  }
  const along = runs(off, where, 1),
    down = runs(off, where, FRAME.width),
    most = where
      .map((at) => ({ at, by: Math.min(along[at], down[at]) }))
      .sort((one, other) => other.by - one.by),
    { at, by } = most[OF_A_LINE] ?? { at: 0, by: 0 };
  return {
    ...{ covered, by },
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
  const chip = readOften(),
    drawn = readOften(),
    long = pictures.flatMap(({ corners }, nth) => {
      const whole = cornersOnChip(lens, { corners });
      return cutToPicture(whole) === whole ? [] : [{ corners, nth }];
    });
  return LINES.flatMap(({ line, rim }) => {
    const art = darkWithin(rim);
    return long.flatMap(({ corners, nth }) => {
      const cut = cutToPicture(
        cornersOnChip(lens, { corners: within(corners, rim) }),
      );
      if (!cut.length) return [];
      chip.c.clearRect(0, 0, FRAME.width, FRAME.height);
      drawn.c.clearRect(0, 0, FRAME.width, FRAME.height);
      surfaces.lay(chip.c, lens, [{ corners, art, moves: true }], NO_LIGHT);
      drawn.c.beginPath();
      for (const [x, y, , w] of cut)
        drawn.c.lineTo(
          ((x / w + 1) / 2) * FRAME.width,
          ((1 - y / w) / 2) * FRAME.height,
        );
      drawn.c.fill();
      const { covered, ...off } = worst(alphas(chip.c), alphas(drawn.c));
      return covered < TOO_SMALL ? [] : [{ nth, line, ...off }];
    });
  });
}
