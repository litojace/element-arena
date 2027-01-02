/** A pose cut out of the canvas it was painted on (still-painter.ts). */
import type { PaintedPose, PoseBox } from "./comic-actors";
import { figureBox, stanceOf, type Stance, type PixelBox } from "./figure-box";
import type { Room } from "./figure-room";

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
 * About where the drawing in `within` lies: found on a copy half the size,
 * where every pixel still counts.
 */
function aboutInk(source: HTMLCanvasElement, within: PixelBox) {
  const ink = inkBox(pixelsOf(source, within, 0.5), 0);
  if (!ink) return undefined;
  const doubled = {
    left: ink.left * 2,
    top: ink.top * 2,
    right: ink.right * 2,
    bottom: ink.bottom * 2,
  };
  return withRoom(doubled, within);
}

/**
 * The figure painted on `source` in its `room`, `zoom` px a rig unit, trimmed
 * to its drawing. Most of the room is empty and reading pixels is slow: only
 * about the drawing are they read at full size.
 */
export function cutOut(
  source: HTMLCanvasElement,
  room: Room,
  zoom: number,
): PaintedPose {
  const whole = {
    left: 0,
    top: 0,
    right: (room.left + room.right) * zoom,
    bottom: (room.top + room.bottom) * zoom,
  };
  const about = aboutInk(source, whole);
  const pixels = about && pixelsOf(source, about);
  const ink = pixels && inkBox(pixels, CLEAR);
  const body = pixels && figureBox(pixels.data, pixels.width);
  if (!about || !ink || !body)
    throw new Error("cut-out: the pose drew no figure");
  const picture = withRoom(movedBy(ink, about), whole);
  const stance = stanceOf(pixels.data, pixels.width, body);
  const across = (x: number) => (about.left + x) / zoom - room.left;
  const ends = ({ left, right }: Stance["low"]) => ({
    left: across(left),
    right: across(right),
  });
  const roundAnchor = (b: PixelBox): PoseBox => ({
    left: b.left / zoom - room.left,
    right: b.right / zoom - room.left,
    top: b.top / zoom - room.top,
    bottom: b.bottom / zoom - room.top,
  });
  return {
    canvas: copyOf(source, picture).canvas,
    picture: roundAnchor(picture),
    figure: roundAnchor(movedBy(body, about)),
    stance: {
      left: across(stance.left),
      right: across(stance.right),
      middle: across(stance.middle),
      breadth: stance.breadth / zoom,
      low: ends(stance.low),
      lies: ends(stance.lies),
    },
  };
}
