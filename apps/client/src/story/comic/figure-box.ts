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

/** How a figure stands: where its feet meet the ground, and its body. */
export interface Stance {
  /** From its feet's left to their right, in the picture. */
  left: number;
  right: number;
  /** Its body's middle, by weight: what is over the ground under it in the air. */
  middle: number;
  /** How wide its body is on average, its ears, wings and tail counted in. */
  breadth: number;
  /** Its body near the ground, left to right: a shell or a belly over its feet. */
  low: { left: number; right: number };
  /** How far out each side something of it lies on the ground, or hardly over
   *  it: a tail. Its feet's end where nothing does. */
  lies: { left: number; right: number };
}
/** What is this near its lowest point, a share of its height, is its feet:
 *  the higher up, the less. */
const FEET_SHARE = 0.08;
/** And this near, its body near the ground. */
const LOW_SHARE = 0.35;

/** What hangs this high over the ground, a share of its height, lies on it; and
 *  from so high on, not at all (the films' numbers: a tail, shadow-reach.ts). */
const LIES = { all: 0.05, none: 0.18 } as const;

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

/** Where the solid pixels of rows `from` to `to` lie: their middle, and how
 *  far each side an even row of them would reach. (A lone toe, a staff's tip
 *  or a tail hardly moves it.) `counts`: how much a row's pixels count. */
function spanOf(
  data: Uint8ClampedArray,
  width: number,
  { left, right }: PixelBox,
  from: number,
  to: number,
  counts: (y: number) => number = () => 1,
) {
  let count = 0,
    sum = 0,
    squares = 0;
  for (let y = from; y < to; y++) {
    const each = counts(y);
    for (let x = left; x < right; x++) {
      if (data[(y * width + x) * 4 + 3] < SOLID_ALPHA) continue;
      count += each;
      sum += each * (x + 0.5);
      squares += each * (x + 0.5) ** 2;
    }
  }
  const middle = sum / count;
  const half = Math.sqrt(3 * Math.max(0, squares / count - middle ** 2));
  return { count, middle, left: middle - half, right: middle + half };
}

/** The lowest solid row of each column of `box`, from its left; -1: none. */
function lowestRows(data: Uint8ClampedArray, width: number, box: PixelBox) {
  const { left, right, top, bottom } = box;
  return Array.from({ length: right - left }, (_, i) => {
    for (let y = bottom - 1; y >= top; y--)
      if (data[(y * width + left + i) * 4 + 3] >= SOLID_ALPHA) return y;
    return -1;
  });
}

/**
 * How far out from the feet's `end`, to the `way` side, something of the
 * figure lies on the ground. The higher the lowest spot of it hangs, the less
 * of it counts: one lifted clear (a wing, a tail held up) doesn't.
 */
function liesOut(
  rows: readonly number[],
  { left, right, top, bottom }: PixelBox,
  end: number,
  way: 1 | -1,
) {
  const tall = bottom - top;
  const over = (x: number) => (bottom - 1 - rows[x - left]) / tall;
  const from = Math.min(right - 1, Math.max(left, Math.round(end)));
  let far = from;
  for (let x = from; x >= left && x < right; x += way)
    if (over(x) < LIES.none) far = x;
  // (Its outer half: beside a foot all is low.)
  let lowest = Infinity;
  for (let x = Math.round((from + far) / 2); x !== far + way; x += way)
    lowest = Math.min(lowest, over(x));
  const off = (lowest - LIES.all) / (LIES.none - LIES.all);
  return end + (far - from) * (1 - Math.min(1, Math.max(0, off)));
}

/** How the figure in `box` of a picture's RGBA `data` stands, in pixels. */
export function stanceOf(
  data: Uint8ClampedArray,
  width: number,
  box: PixelBox,
): Stance {
  const tall = box.bottom - box.top;
  const lowest = (share: number, counts?: (y: number) => number) =>
    spanOf(
      data,
      width,
      box,
      Math.floor(box.bottom - Math.max(1, tall * share)),
      box.bottom,
      counts,
    );
  const body = spanOf(data, width, box, box.top, box.bottom);
  // (All or nothing by height, one wing's tip a hair under the other took
  // the whole shadow to its side: Mystowl, 23 Dec.)
  const deep = Math.max(1, tall * FEET_SHARE);
  const feet = lowest(FEET_SHARE, (y) =>
    Math.max(0, 1 - (box.bottom - 1 - y) / deep),
  );
  const low = lowest(LOW_SHARE);
  const rows = lowestRows(data, width, box);
  return {
    left: feet.left,
    right: feet.right,
    middle: body.middle,
    breadth: body.count / tall,
    low: { left: low.left, right: low.right },
    lies: {
      left: liesOut(rows, box, feet.left, -1),
      right: liesOut(rows, box, feet.right, 1),
    },
  };
}
