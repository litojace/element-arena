/**
 * Where each piece of a modeled sheet lies in its texture.
 */
import { packSpirePieces, type SpirePiece } from "../spire-court-art";

/** The painted zones' shelves: the tallest first, side by side. */
export const inShelves = packSpirePieces;

/**
 * The same, and a small piece goes under a shorter one of its shelf where that
 * leaves it room: for a few tall pictures and some little ones, whose row would
 * be mostly empty.
 */
export function tucked(
  pieces: SpirePiece[],
  k: number,
): ReturnType<typeof packSpirePieces> {
  const maxW = 2048;
  const free: { x: number; y: number; w: number; h: number }[] = [];
  let x = 0,
    y = 0,
    row = 0,
    width = 0;
  // The tallest first, so each shelf is as high as the first on it.
  const spots = packSpirePieces(pieces, k).spots.map((s) => {
    const room = free.find(({ w, h }) => w >= s.pw && h >= s.ph);
    if (room) {
      const spot = { ...s, x: room.x, y: room.y };
      room.x += s.pw;
      room.w -= s.pw;
      return spot;
    }
    if (x + s.pw > maxW) {
      x = 0;
      y += row;
      row = 0;
    }
    row = Math.max(row, s.ph);
    free.push({ x, y: y + s.ph, w: s.pw, h: row - s.ph });
    const spot = { ...s, x, y };
    x += s.pw;
    width = Math.max(width, x);
    return spot;
  });
  return { spots, width: Math.max(1, width), height: Math.max(1, y + row) };
}
