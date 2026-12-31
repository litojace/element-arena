// A painted piece's cells: the few tight boxes that hold every pixel of it.
// The graphics chip blends a box's empty pixels too, so a bent tail or a
// pair of horns costs less in two boxes than in one. All of a piece's cells
// are placed together (kit/split.ts) and meet edge to edge.

/** A box of pixels. */
export interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Each pixel's alpha, row by row. */
export interface AlphaMap {
  w: number;
  h: number;
  at: Uint8Array;
}
/** Fainter than this, of 255, a pixel is empty. */
const EMPTY = 3;

const area = (c: Cell) => c.w * c.h;

/** A cut falls on one of this many lines across and down a piece. */
const LINES = 18;
const NONE = { cost: 0, cells: [] as Cell[] };

/** Where the cuts may fall along a side, its two ends among them. */
const linesAlong = (length: number) => {
  const tiles = Math.min(LINES, length);
  return Array.from({ length: tiles + 1 }, (_, i) =>
    Math.round((i * length) / tiles),
  );
};
/** The tight box of what is painted between two corners, if anything is. */
function tightIn(
  { at, w }: AlphaMap,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): Cell | undefined {
  let [left, right, top, bottom] = [x1, -1, y1, -1];
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      if (at[y * w + x] <= EMPTY) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  return bottom < 0
    ? undefined
    : { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}
const joined = (a?: Cell, b?: Cell): Cell | undefined => {
  if (!a || !b) return a ?? b;
  const x = Math.min(a.x, b.x),
    y = Math.min(a.y, b.y);
  return {
    x,
    y,
    w: Math.max(a.x + a.w, b.x + b.w) - x,
    h: Math.max(a.y + a.h, b.y + b.h) - y,
  };
};

/**
 * A piece's cells: the cheapest set of boxes that holds all of it, where each
 * box costs its pixels and `worth` more (it is one more image to place). None
 * if nothing is painted. Every part of the piece is solved from its smaller
 * parts, so a ring is opened round its hole, which no single cut would win.
 */
export function cellsOf(map: AlphaMap, worth: number): Cell[] {
  const xs = linesAlong(map.w),
    ys = linesAlong(map.h),
    [across, down] = [xs.length - 1, ys.length - 1];
  interface Part {
    box?: Cell;
    cost: number;
    cells: Cell[];
  }
  const parts: Part[] = [],
    slot = (a: number, b: number, c: number, d: number) =>
      ((a * (across + 1) + b) * (down + 1) + c) * (down + 1) + d;
  const solve = (a: number, b: number, c: number, d: number): Part => {
    const box =
      b - a === 1 && d - c === 1
        ? tightIn(map, xs[a], ys[c], xs[b], ys[d])
        : b - a > 1
          ? joined(
              parts[slot(a, b - 1, c, d)].box,
              parts[slot(b - 1, b, c, d)].box,
            )
          : joined(
              parts[slot(a, b, c, d - 1)].box,
              parts[slot(a, b, d - 1, d)].box,
            );
    if (!box) return NONE;
    let cost = area(box) + worth,
      halves: Part[] | undefined;
    const consider = (one: Part, other: Part) => {
      if (one.cost + other.cost >= cost) return;
      cost = one.cost + other.cost;
      halves = [one, other];
    };
    for (let at = a + 1; at < b; at++)
      consider(parts[slot(a, at, c, d)], parts[slot(at, b, c, d)]);
    for (let at = c + 1; at < d; at++)
      consider(parts[slot(a, b, c, at)], parts[slot(a, b, at, d)]);
    return { box, cost, cells: halves?.flatMap((h) => h.cells) ?? [box] };
  };
  for (let wide = 1; wide <= across; wide++)
    for (let tall = 1; tall <= down; tall++)
      for (let a = 0; a + wide <= across; a++)
        for (let c = 0; c + tall <= down; c++)
          parts[slot(a, a + wide, c, c + tall)] = solve(
            a,
            a + wide,
            c,
            c + tall,
          );
  return parts[slot(0, across, 0, down)].cells;
}
