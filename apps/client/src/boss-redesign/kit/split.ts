// A piece painted in several cells (kit/cells.ts) is placed as several
// images that move as one.

/** The further cells of a piece, by the piece's name. */
export type Splits = Record<string, string[]>;

/** The name of a piece's cell: the first keeps the piece's own. */
export const cellName = (piece: string, n: number) =>
  n ? `${piece}~${n}` : piece;

/** The images for these placements, each piece's cells together. */
export function withCells<P extends { key: string; piece: string }>(
  placements: P[],
  splits?: Splits,
): P[] {
  if (!splits) return placements;
  return placements.flatMap((p) => [
    p,
    ...(splits[p.piece] ?? []).map((piece, i) => ({
      ...p,
      key: cellName(p.key, i + 1),
      piece,
    })),
  ]);
}
