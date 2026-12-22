/**
 * Where a painted figure's body is in its picture. A pose's picture holds
 * more than the body: the skin's sparks, motes and glow, a glint over the
 * head. Measured by all of it, a fighter stood small and off the ground (a
 * mote under its feet held it up), so a comic sizes and stands a figure by
 * its solid pieces: the body, and what it holds or wears apart from it.
 */

/** A pixel at least this opaque is the figure itself, not a soft edge. */
export const SOLID_ALPHA = 200;
/** A piece apart from the body is the figure's from this share of its size
 *  (a lantern, a floating hand); a spark is far smaller. */
const PIECE_SHARE = 0.04;

/** Pixels from the picture's top left; right and bottom are past the last. */
export interface PixelBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** One solid piece from the pixel `first`, its pixels ticked off `open`. */
function pieceFrom(
  open: Uint8Array,
  width: number,
  first: number,
  stack: Int32Array,
) {
  const box = { left: width, top: Infinity, right: 0, bottom: 0 };
  let size = 0,
    depth = 0;
  const visit = (i: number) => {
    if (!open[i]) return;
    open[i] = 0;
    stack[depth++] = i;
  };
  visit(first);
  while (depth) {
    const i = stack[--depth],
      x = i % width,
      y = (i - x) / width;
    size++;
    box.left = Math.min(box.left, x);
    box.right = Math.max(box.right, x + 1);
    box.top = Math.min(box.top, y);
    box.bottom = Math.max(box.bottom, y + 1);
    if (x) visit(i - 1);
    if (x < width - 1) visit(i + 1);
    if (y) visit(i - width);
    if (i + width < open.length) visit(i + width);
  }
  return { size, box };
}

/**
 * The box of the figure in a picture's RGBA `data`, `width` px wide, or
 * undefined if nothing in it is solid.
 */
export function figureBox(
  data: Uint8ClampedArray,
  width: number,
): PixelBox | undefined {
  const open = new Uint8Array(data.length / 4);
  for (let i = 0; i < open.length; i++)
    open[i] = data[i * 4 + 3] >= SOLID_ALPHA ? 1 : 0;
  const stack = new Int32Array(open.length);
  const pieces: ReturnType<typeof pieceFrom>[] = [];
  for (let i = 0; i < open.length; i++)
    if (open[i]) pieces.push(pieceFrom(open, width, i, stack));
  if (!pieces.length) return undefined;
  const body = Math.max(...pieces.map((p) => p.size));
  const own = pieces
    .filter((p) => p.size >= body * PIECE_SHARE)
    .map((p) => p.box);
  return {
    left: Math.min(...own.map((b) => b.left)),
    top: Math.min(...own.map((b) => b.top)),
    right: Math.max(...own.map((b) => b.right)),
    bottom: Math.max(...own.map((b) => b.bottom)),
  };
}
