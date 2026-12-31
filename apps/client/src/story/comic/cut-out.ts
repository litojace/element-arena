/** A pose cut out of the sheet it was painted on (still-sheet.ts). */
import type { PaintedPose, PoseBox } from "./comic-actors";
import { figureBox, stanceOf, type PixelBox } from "./figure-box";
import type { SheetCell } from "./still-sheet";

/** Pixels of empty room kept round a trimmed figure. */
const TRIM_ROOM = 6;
/** A pixel no more opaque than this is no part of the drawing. */
const CLEAR = 8;

/** `box`'s top left moved to `by`'s. */
const movedBy = (box: PixelBox, by: PixelBox): PixelBox => ({
  left: box.left + by.left,
  top: box.top + by.top,
  right: box.right + by.left,
  bottom: box.bottom + by.top,
});

/** `box` with room round it, as far as `within` goes. */
const withRoom = (box: PixelBox, within: PixelBox): PixelBox => ({
  left: Math.max(within.left, box.left - TRIM_ROOM),
  top: Math.max(within.top, box.top - TRIM_ROOM),
  right: Math.min(within.right, box.right + TRIM_ROOM),
  bottom: Math.min(within.bottom, box.bottom + TRIM_ROOM),
});

/** `from`'s `box` on a canvas of its own, at `share` of its size. */
function copyOf(
  from: HTMLCanvasElement,
  box: PixelBox,
  { share = 1, read = false } = {},
) {
  const wide = box.right - box.left,
    tall = box.bottom - box.top;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(wide * share);
  canvas.height = Math.ceil(tall * share);
  const g = canvas.getContext("2d", { willReadFrequently: read });
  if (!g)
    throw new Error(
      `cut-out: no 2D context for ${canvas.width}×${canvas.height} px`,
    );
  const [w, h] = [wide * share, tall * share];
  g.drawImage(from, box.left, box.top, wide, tall, 0, 0, w, h);
  return { canvas, g };
}

/** The pixels of `from`'s `box`, at `share` of its size. */
function pixelsOf(from: HTMLCanvasElement, box: PixelBox, share = 1) {
  const { canvas, g } = copyOf(from, box, { share, read: true });
  const { width, height } = canvas;
  const { data } = g.getImageData(0, 0, width, height);
  canvas.width = canvas.height = 0;
  return { data, width };
}

/** The box of all that is more opaque than `clear`, if anything is. */
function inkBox(
  { data, width }: ReturnType<typeof pixelsOf>,
  clear: number,
): PixelBox | undefined {
  let left = width,
    top = Infinity,
    right = 0,
    bottom = 0;
  for (let y = 0, i = 3; i < data.length; y++)
    for (let x = 0; x < width; x++, i += 4) {
      if (data[i] <= clear) continue;
      if (x < left) left = x;
      if (x >= right) right = x + 1;
      if (y < top) top = y;
      bottom = y + 1;
    }
  return right ? { left, top, right, bottom } : undefined;
}

/**
 * About where the drawing in `cell` lies: found on a copy half the size,
 * where every pixel still counts.
 */
function aboutInk(source: HTMLCanvasElement, cell: PixelBox) {
  const ink = inkBox(pixelsOf(source, cell, 0.5), 0);
  if (!ink) return undefined;
  const doubled = {
    left: ink.left * 2,
    top: ink.top * 2,
    right: ink.right * 2,
    bottom: ink.bottom * 2,
  };
  return withRoom(movedBy(doubled, cell), cell);
}

/**
 * The figure cut out of its cell, trimmed to its drawing. Most of a cell is
 * empty and reading pixels is slow: only about the drawing are they read at
 * full size. `air` rig units under it are its own: it floats that high.
 */
export function cutOut(
  source: HTMLCanvasElement,
  cell: SheetCell,
  zoom: number,
  air = 0,
): PaintedPose {
  const whole = {
    left: cell.x * zoom,
    top: cell.y * zoom,
    right: (cell.x + cell.left + cell.right) * zoom,
    bottom: (cell.y + cell.top + cell.bottom) * zoom,
  };
  const about = aboutInk(source, whole);
  const pixels = about && pixelsOf(source, about);
  const ink = pixels && inkBox(pixels, CLEAR);
  const body = pixels && figureBox(pixels.data, pixels.width);
  if (!about || !ink || !body)
    throw new Error("cut-out: the pose drew no figure");
  const picture = withRoom(movedBy(ink, about), whole);
  const stance = stanceOf(pixels.data, pixels.width, body);
  const across = (x: number) =>
    (about.left + x - whole.left) / zoom - cell.left;
  const roundAnchor = (b: PixelBox): PoseBox => ({
    left: (b.left - whole.left) / zoom - cell.left,
    right: (b.right - whole.left) / zoom - cell.left,
    top: (b.top - whole.top) / zoom - cell.top,
    bottom: (b.bottom - whole.top) / zoom - cell.top,
  });
  const figure = roundAnchor(movedBy(body, about));
  return {
    canvas: copyOf(source, picture).canvas,
    picture: roundAnchor(picture),
    figure: { ...figure, bottom: figure.bottom + air },
    stance: {
      left: across(stance.left),
      right: across(stance.right),
      middle: across(stance.middle),
      breadth: stance.breadth / zoom,
      low: { left: across(stance.low.left), right: across(stance.low.right) },
    },
  };
}
