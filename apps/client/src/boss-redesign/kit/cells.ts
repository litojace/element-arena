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

/** The first and last painted pixel of every row or column of a cell. */
function spans(map: AlphaMap, cell: Cell, along: "rows" | "columns") {
  const lines = along === "rows" ? cell.h : cell.w,
    length = along === "rows" ? cell.w : cell.h;
  return Array.from({ length: lines }, (_, line) => {
    let from = length,
      to = -1;
    for (let i = 0; i < length; i++) {
      const x = cell.x + (along === "rows" ? i : line),
        y = cell.y + (along === "rows" ? line : i);
      if (map.at[y * map.w + x] <= EMPTY) continue;
      from = Math.min(from, i);
      to = i;
    }
    return { from, to };
  });
}
type Span = { from: number; to: number };

/** The tight box round lines `a` to `b` (not included) of a cell, if any is painted. */
function around(
  cell: Cell,
  lines: Span[],
  along: "rows" | "columns",
  a: number,
  b: number,
): Cell | undefined {
  while (a < b && lines[a].to < 0) a++;
  while (b > a && lines[b - 1].to < 0) b--;
  if (a === b) return undefined;
  let from = Infinity,
    to = -1;
  for (let i = a; i < b; i++) {
    from = Math.min(from, lines[i].from);
    to = Math.max(to, lines[i].to);
  }
  const length = to - from + 1;
  return along === "rows"
    ? { x: cell.x + from, y: cell.y + a, w: length, h: b - a }
    : { x: cell.x + a, y: cell.y + from, w: b - a, h: length };
}

/** The cut that leaves the least empty, and how many pixels it saves. */
function bestCut(map: AlphaMap, cell: Cell) {
  let best: { saves: number; cells: Cell[] } = { saves: 0, cells: [] };
  for (const along of ["rows", "columns"] as const) {
    const lines = spans(map, cell, along);
    for (let i = 1; i < lines.length; i++) {
      const cells = [
        around(cell, lines, along, 0, i),
        around(cell, lines, along, i, lines.length),
      ].filter((c) => c !== undefined);
      const saves = area(cell) - cells.reduce((sum, c) => sum + area(c), 0);
      if (saves > best.saves) best = { saves, cells };
    }
  }
  return best;
}

/**
 * A piece's cells: one, cut again while a cut saves at least `worth` pixels
 * (each cell is one more image to place). None if nothing is painted.
 */
export function cellsOf(map: AlphaMap, worth: number): Cell[] {
  const page = { x: 0, y: 0, w: map.w, h: map.h };
  const whole = around(page, spans(map, page, "rows"), "rows", 0, map.h);
  if (!whole) return [];
  const cut = (cell: Cell): Cell[] => {
    const { saves, cells } = bestCut(map, cell);
    return saves >= worth ? cells.flatMap(cut) : [cell];
  };
  return cut(whole);
}
