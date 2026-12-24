// In the harness page: the line round what is drawn on a board, as few points
// as keep its shape.

export type Point = [x: number, y: number];
/** Cells this many of the board's pixels wide are drawn on, or not. */
const CELL = 4;
/** More than this (of 255) counts as drawn: not a soft shade or a glow. */
const DRAWN = 140;
/** Parts this near each other are one shape, in cells. */
const JOIN = 5;
/** How far, in the board's pixels, a point left out may lie off the line. */
const OFF = 5;

/** The outline of the largest thing drawn between `from` and `to` (x, board pixels). */
export function trace(board: HTMLCanvasElement, from: number, to: number) {
  const w = Math.ceil((to - from) / CELL) + 2 * JOIN + 2,
    h = Math.ceil(board.height / CELL) + 2 * JOIN + 2,
    drawn = joined(cellsOf(board, from, to, w, h), w, h),
    line = walk(largest(drawn, w, h), w);
  return simplify(line, OFF / CELL).map(([x, y]): Point => [
    from + (x - JOIN - 0.5) * CELL,
    (y - JOIN - 0.5) * CELL,
  ]);
}
/** Which cells are drawn on, with an empty border round them. */
function cellsOf(
  board: HTMLCanvasElement,
  from: number,
  to: number,
  w: number,
  h: number,
) {
  const { data, width } = board
      .getContext("2d", { willReadFrequently: true })!
      .getImageData(from, 0, to - from, board.height),
    cells = new Uint8Array(w * h);
  for (let y = 0; y < board.height; y += CELL)
    for (let x = 0; x < width; x += CELL)
      if (data[(y * width + x) * 4 + 3] > DRAWN)
        cells[(y / CELL + JOIN + 1) * w + x / CELL + JOIN + 1] = 1;
  return cells;
}
/** Grown and shrunk again: narrow gaps close, the outside stays. */
function joined(cells: Uint8Array, w: number, h: number) {
  const spread = (from: Uint8Array, kind: 0 | 1) => {
    const out = from.slice();
    for (let y = JOIN; y < h - JOIN; y++)
      for (let x = JOIN; x < w - JOIN; x++)
        if (from[y * w + x] === kind)
          for (let dy = -JOIN; dy <= JOIN; dy++)
            for (let dx = -JOIN; dx <= JOIN; dx++)
              if (dx * dx + dy * dy <= JOIN * JOIN)
                out[(y + dy) * w + x + dx] = kind;
    return out;
  };
  return spread(spread(cells, 1), 0);
}
/** The cells of the largest connected part, nothing else. */
function largest(cells: Uint8Array, w: number, h: number) {
  const left = cells.slice();
  let best: number[] = [];
  for (let start = 0; start < w * h; start++) {
    if (!left[start]) continue;
    const part = [start];
    left[start] = 0;
    for (const at of part)
      for (const next of [at - 1, at + 1, at - w, at + w])
        if (left[next]) {
          left[next] = 0;
          part.push(next);
        }
    if (part.length > best.length) best = part;
  }
  if (!best.length) throw Error("nothing drawn to trace");
  const out = new Uint8Array(w * h);
  for (const at of best) out[at] = 1;
  return out;
}
/** Round the outside with the shape on the right hand, corner to corner. */
function walk(cells: Uint8Array, w: number) {
  const start = cells.indexOf(1),
    sx = start % w,
    sy = Math.floor(start / w),
    inside = (x: number, y: number) => cells[y * w + x] === 1,
    // Right, down, left, up; and the cells ahead of a corner, left and right.
    steps = [
      { dx: 1, dy: 0, left: [0, -1], right: [0, 0] },
      { dx: 0, dy: 1, left: [0, 0], right: [-1, 0] },
      { dx: -1, dy: 0, left: [-1, 0], right: [-1, -1] },
      { dx: 0, dy: -1, left: [-1, -1], right: [0, -1] },
    ];
  const line: Point[] = [];
  let [x, y, way] = [sx, sy, 0];
  do {
    line.push([x, y]);
    x += steps[way].dx;
    y += steps[way].dy;
    const { left, right } = steps[way];
    if (inside(x + left[0], y + left[1])) way = (way + 3) % 4;
    else if (!inside(x + right[0], y + right[1])) way = (way + 1) % 4;
  } while (x !== sx || y !== sy);
  return line;
}
/** Leave out the points that lie within `off` of the line between others. */
function simplify(line: Point[], off: number): Point[] {
  const half = Math.floor(line.length / 2);
  return [
    ...between(line.slice(0, half + 1), off).slice(0, -1),
    ...between([...line.slice(half), line[0]], off).slice(0, -1),
  ];
}
function between(line: Point[], off: number): Point[] {
  const [a, b] = [line[0], line[line.length - 1]],
    [dx, dy] = [b[0] - a[0], b[1] - a[1]],
    length = Math.hypot(dx, dy) || 1;
  let far = 0,
    at = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const d =
      Math.abs((line[i][0] - a[0]) * dy - (line[i][1] - a[1]) * dx) / length;
    if (d > far) [far, at] = [d, i];
  }
  return far <= off
    ? [a, b]
    : [
        ...between(line.slice(0, at + 1), off).slice(0, -1),
        ...between(line.slice(at), off),
      ];
}
