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

/** Solid pixels that touch, side by side or one over the other. */
interface Piece {
  box: PixelBox;
  size: number;
  /** The piece it turned out to be part of. */
  partOf?: Piece;
}
/** A stretch of solid pixels in one row. */
interface Run {
  left: number;
  right: number;
  piece: Piece;
}

const wholeOf = (piece: Piece): Piece => {
  while (piece.partOf) piece = piece.partOf;
  return piece;
};

/** `a` and `b` touch: one piece from now on. */
function join(a: Piece, b: Piece) {
  const [into, from] = [wholeOf(a), wholeOf(b)];
  if (into === from) return;
  from.partOf = into;
  into.size += from.size;
  into.box = {
    left: Math.min(into.box.left, from.box.left),
    right: Math.max(into.box.right, from.box.right),
    top: Math.min(into.box.top, from.box.top),
    bottom: Math.max(into.box.bottom, from.box.bottom),
  };
}

/** The solid runs of row `y`, from the left, each a piece so far. */
function runsOf(data: Uint8ClampedArray, width: number, y: number) {
  const runs: Run[] = [];
  const alpha = y * width * 4 + 3;
  for (let x = 0; x < width; x++) {
    if (data[alpha + x * 4] < SOLID_ALPHA) continue;
    const left = x;
    while (x < width && data[alpha + x * 4] >= SOLID_ALPHA) x++;
    const box = { left, right: x, top: y, bottom: y + 1 };
    runs.push({ left, right: x, piece: { box, size: x - left } });
  }
  return runs;
}

/**
 * A picture's solid pieces, found row by row, a run at a time: a comic with
 * a crowd measures a hundred million pixels as it opens, most of them empty.
 */
function solidPieces(data: Uint8ClampedArray, width: number) {
  const pieces: Piece[] = [];
  let above: Run[] = [];
  for (let y = 0; y * width * 4 < data.length; y++) {
    const runs = runsOf(data, width, y);
    let first = 0;
    for (const { left, right, piece } of runs) {
      while (first < above.length && above[first].right <= left) first++;
      for (let i = first; i < above.length && above[i].left < right; i++)
        join(above[i].piece, piece);
      pieces.push(piece);
    }
    above = runs;
  }
  return pieces.filter((piece) => !piece.partOf);
}

/**
 * The box of the figure in a picture's RGBA `data`, `width` px wide, or
 * undefined if nothing in it is solid.
 */
export function figureBox(
  data: Uint8ClampedArray,
  width: number,
): PixelBox | undefined {
  const pieces = solidPieces(data, width);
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
