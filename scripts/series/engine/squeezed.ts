/**
 * A picture for where it is drawn far smaller than it was painted, and not
 * alike both ways: a lid seen from the side keeps its width and loses its
 * depth. Drawn straight from the full picture, its thin lines come out as
 * dashes. So it is halved first, each way as often as that way needs, once.
 */
import { newCanvas, type Picture } from "./paint";

type Halved = [across: number, down: number];
const made = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();

/** Halved so often that about two of its pixels fall on one. */
const halvings = (pixels: number, shown: number) =>
  Math.max(
    0,
    Math.min(
      Math.floor(Math.log2(pixels)),
      Math.ceil(Math.log2(pixels / Math.max(1, shown))) - 1,
    ),
  );

function halved(canvas: HTMLCanvasElement, [across, down]: Halved) {
  if (!across && !down) return canvas;
  const known = made.get(canvas) ?? new Map<string, HTMLCanvasElement>();
  made.set(canvas, known);
  const key = `${across} ${down}`,
    old = known.get(key);
  if (old) return old;
  const from: HTMLCanvasElement = halved(
      canvas,
      across ? [across - 1, down] : [across, down - 1],
    ),
    { canvas: half, c } = newCanvas(
      across ? from.width / 2 : from.width,
      across ? from.height : from.height / 2,
    );
  c.drawImage(from, 0, 0, half.width, half.height);
  known.set(key, half);
  return half;
}

/** The picture for a place where all of it is `wide` by `high` pixels. */
export const squeezed = (
  picture: Picture,
  wide: number,
  high: number,
): Picture => ({
  ...picture,
  canvas: halved(picture.canvas, [
    halvings(picture.canvas.width, wide),
    halvings(picture.canvas.height, high),
  ]),
});
