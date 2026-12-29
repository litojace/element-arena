/**
 * The box as a finished picture, kept for as long as it is seen the same way:
 * laying its sides in perspective takes too long to do again in every frame of a
 * box that only sways on a head or stands on a floor. (What is drawn:
 * box-in-view.ts.)
 */
import { newCanvas } from "../engine/paint";
import type { Box } from "./box";
import { drawBoxSeen, outerSpots, type BoxState } from "./box-in-view";
import { FRONT, seenBox, type BoxView, type SeenBox } from "./box-view";

/** So many of them, the last ones used. */
const KEPT = 6;
/** Pixels a unit of its own: the next one that is fine enough. */
const DENSE = [3, 6, 12] as const;
/** The light on it changes in steps of so many radians of its roll: too small to
 *  see, and a box that sways needs only a few pictures. */
const ROLLS = 0.04;
/** Bows, ropes and lines past its corners, and what a knock drives out. */
const ROOM = 26;

interface Kept {
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  dense: number;
}
const pictures = new WeakMap<Box, Map<string, Kept>>();

function paint(box: Box, seen: SeenBox, state: BoxState, dense: number): Kept {
  const spots = outerSpots(state).map((spot) => seen.at(spot)),
    xs = spots.map(([x]) => x),
    ys = spots.map(([, y]) => y),
    x = Math.min(...xs) - ROOM,
    y = Math.min(...ys) - ROOM,
    wide = Math.max(...xs) + ROOM - x,
    high = Math.max(...ys) + ROOM - y;
  const { canvas, c } = newCanvas(
    Math.ceil(wide * dense),
    Math.ceil(high * dense),
  );
  c.imageSmoothingQuality = "high";
  c.scale(dense, dense);
  c.translate(-x, -y);
  drawBoxSeen(c, box, seen, state);
  return { canvas, x, y, dense };
}
function pictureOf(box: Box, view: BoxView, state: BoxState, pixels: number) {
  const known = pictures.get(box) ?? new Map<string, Kept>();
  pictures.set(box, known);
  const { roll = 0 } = state,
    even = { ...state, roll: Math.round(roll / ROLLS) * ROLLS },
    dense = DENSE.find((it) => it >= pixels) ?? DENSE[DENSE.length - 1],
    key = JSON.stringify([
      ...[view.turn, view.tilt, view.above, view.far, dense],
      ...[even.lid, even.side ?? 0, even.plank ?? 0, even.roll],
    ]);
  const picture = known.get(key) ?? paint(box, seenBox(view), even, dense);
  // The last used is the last to go.
  known.delete(key);
  known.set(key, picture);
  if (known.size > KEPT) known.delete(known.keys().next().value!);
  return picture;
}

/** The box, seen so; returns where its spots are. */
export function drawBoxFrom(
  c: CanvasRenderingContext2D,
  box: Box,
  view: Partial<BoxView> | undefined,
  state: BoxState,
) {
  const whole = { ...FRONT, ...view },
    { a, b, c: across, d } = c.getTransform(),
    pixels = Math.max(Math.hypot(a, b), Math.hypot(across, d)),
    { canvas, x, y, dense } = pictureOf(box, whole, state, pixels);
  c.save();
  c.imageSmoothingQuality = "high";
  c.drawImage(canvas, x, y, canvas.width / dense, canvas.height / dense);
  c.restore();
  return seenBox(whole);
}
