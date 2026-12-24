// A piece painted in several cells (kit/cells.ts) is placed as several
// images that move as one.

/** The further cells of a piece, by the piece's name. */
export type Splits = Record<string, string[]>;

/** The name of a piece's cell: the first keeps the piece's own. */
export const cellName = (piece: string, n: number) =>
  n ? `${piece}~${n}` : piece;

/** Each image's key for its piece's further cells: made once, not every frame. */
const cellKeys = new Map<string, string[]>();
function cellKey(key: string, n: number) {
  let keys = cellKeys.get(key);
  if (!keys) cellKeys.set(key, (keys = []));
  return (keys[n] ??= cellName(key, n));
}

/** The images for these placements, each piece's cells together. */
export function withCells<P extends { key: string; piece: string }>(
  placements: P[],
  splits?: Splits,
): P[] {
  if (!splits) return placements;
  // Every frame of a fight comes through here: a plain loop, no lists between.
  const images: P[] = [];
  for (const p of placements) {
    images.push(p);
    const cells = splits[p.piece];
    if (!cells) continue;
    for (let i = 0; i < cells.length; i++)
      images.push({ ...p, key: cellKey(p.key, i + 1), piece: cells[i] });
  }
  return images;
}
