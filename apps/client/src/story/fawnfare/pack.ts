// Packing Fawnfare's pieces into one atlas page: each piece's box (art
// units) is cut to whole pixels at `q` pixels a unit, then laid in rows,
// tallest first. Pure numbers: atlas.ts paints into the cells.

/** A box in art units: x, y, width, height. */
export type Box = [number, number, number, number];

/** A piece's cell on the page, in pixels, and the art box it shows. */
export interface Cell {
  frame: string;
  /** Where on the page (px). */
  px: number;
  py: number;
  /** Its size on the page (px). */
  w: number;
  h: number;
  /** The art it shows (art units), exactly w / q by h / q. */
  box: Box;
}

/** Room round each piece's measured drawing, for its lines (art units). */
export const PIECE_MARGIN = 5;
/** Empty pixels between cells, so no cell's edge filters into the next. */
const GAP = 2;

/**
 * Lay the pieces' boxes out on one page about `width` pixels wide. Each box
 * grows by the margin and out to whole pixels, so a cell never cuts its art.
 */
export function packCells(
  boxes: { frame: string; box: Box }[],
  q: number,
  width = 1024 * q,
) {
  const cells: Cell[] = boxes.map(({ frame, box }) => {
    const x0 = Math.floor((box[0] - PIECE_MARGIN) * q) / q,
      y0 = Math.floor((box[1] - PIECE_MARGIN) * q) / q;
    const w = Math.ceil((box[0] + box[2] + PIECE_MARGIN - x0) * q),
      h = Math.ceil((box[1] + box[3] + PIECE_MARGIN - y0) * q);
    return { frame, px: 0, py: 0, w, h, box: [x0, y0, w / q, h / q] };
  });
  const rowWidth = Math.max(width, ...cells.map((c) => c.w + GAP));
  let x = 0,
    y = 0,
    row = 0;
  for (const cell of [...cells].sort((a, b) => b.h - a.h)) {
    if (x + cell.w > rowWidth) {
      x = 0;
      y += row + GAP;
      row = 0;
    }
    cell.px = x;
    cell.py = y;
    x += cell.w + GAP;
    row = Math.max(row, cell.h);
  }
  const used = Math.max(...cells.map((c) => c.px + c.w));
  return { cells, width: used, height: y + row };
}
