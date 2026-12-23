// A page's pieces that lie in several cells (kit/cells.ts), each put together
// again as one picture. Phaser's canvas renderer (the story's comics) needs
// that: it smooths every image it draws at its own edges, so the background
// came through as a hair line where two cells of a body met, and a far
// Keeper's dark edge was drawn round each cell (chapter 6, 23 Dec).
// Only there: a fight (WebGL) draws the cells as they lie and makes no new
// texture (page.ts, isOnCanvas).
import type { Frame } from "./atlas";
import type { Splits } from "./split";

/** Clear pixels between two pieces, for their edges to filter into. */
const PAD = 2;
const PAGE_WIDTH = 2048;

/** A cell's own pixels, whole ones: its frame reaches a hair past them. */
function pixelsOf({ x, y, w, h, q, ox, oy }: Frame) {
  const from = { x: Math.round(x), y: Math.round(y) };
  return {
    ...from,
    w: Math.round(x + w) - from.x,
    h: Math.round(y + h) - from.y,
    /** Where its corner is on its piece, in pixels from the joint. */
    left: from.x - x - ox * q,
    top: from.y - y - oy * q,
  };
}
type Cell = ReturnType<typeof pixelsOf>;

/** Where each piece goes on a page of whole ones, and from which cells. */
export function layWhole(
  frames: Readonly<Record<string, Frame>>,
  splits: Splits,
) {
  const pieces = Object.entries(splits).map(([name, further]) => {
    const cells = [name, ...further].map((cell) => pixelsOf(frames[cell]));
    const left = Math.min(...cells.map((c) => c.left)),
      top = Math.min(...cells.map((c) => c.top));
    // (Cells of one piece are whole pixels apart: they were cut from one.)
    const placed = cells.map((cell) => ({
      cell,
      x: Math.round(cell.left - left),
      y: Math.round(cell.top - top),
    }));
    return {
      name,
      placed,
      left,
      top,
      w: Math.max(...placed.map((p) => p.x + p.cell.w)),
      h: Math.max(...placed.map((p) => p.y + p.cell.h)),
      q: frames[name].q,
    };
  });
  pieces.sort((a, b) => b.h - a.h);
  const wide = Math.max(PAGE_WIDTH, ...pieces.map((p) => p.w + PAD * 2));
  let x = PAD,
    y = PAD,
    shelf = 0;
  const laid: Record<string, Frame> = {};
  const moves: { cell: Cell; x: number; y: number }[] = [];
  for (const { name, placed, left, top, w, h, q } of pieces) {
    if (x + w + PAD > wide) {
      x = PAD;
      y += shelf + PAD;
      shelf = 0;
    }
    laid[name] = { x, y, w, h, q, ox: -left / q, oy: -top / q };
    for (const p of placed)
      moves.push({ cell: p.cell, x: x + p.x, y: y + p.y });
    x += w + PAD;
    shelf = Math.max(shelf, h);
  }
  return { width: wide, height: y + shelf + PAD, frames: laid, moves };
}

/** The page of whole pieces, drawn from the cells on `page`. */
export function drawWhole(
  page: CanvasImageSource,
  { width, height, moves }: ReturnType<typeof layWhole>,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d");
  if (!g)
    throw Error(`whole boss pieces: no 2D context for ${width}×${height}`);
  for (const { cell, x, y } of moves)
    g.drawImage(page, cell.x, cell.y, cell.w, cell.h, x, y, cell.w, cell.h);
  return canvas;
}
