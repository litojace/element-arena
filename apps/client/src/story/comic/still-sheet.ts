/**
 * The sheet a comic's still figures are painted on in one frame
 * (comic-rig-game.ts): each in a cell of its own, wide enough for all it
 * draws, or it would show in its neighbour's picture and be cut in its own.
 */

/** The room a figure needs round the point it is drawn at, in rig units. */
export interface Room {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** A champion and its pose's reach fit in this. */
export const ROOM: Room = { left: 100, top: 140, right: 100, bottom: 60 };

/** Where a figure is painted, in rig units: its cell's corner and its room. */
export interface SheetCell extends Room {
  x: number;
  y: number;
}

/** The sheet's width, unless one figure alone is wider: four champions. */
const SHEET_WIDTH = 800;

/** Cells for figures that need `rooms`, in rows, and the sheet's size. */
export function layOutStills(rooms: readonly Room[]) {
  const cells: SheetCell[] = [];
  let x = 0,
    y = 0,
    row = 0,
    width = 0;
  for (const room of rooms) {
    const w = room.left + room.right;
    if (x > 0 && x + w > SHEET_WIDTH) {
      x = 0;
      y += row;
      row = 0;
    }
    cells.push({ x, y, ...room });
    x += w;
    row = Math.max(row, room.top + room.bottom);
    width = Math.max(width, x);
  }
  return { cells, width, height: y + row };
}
