// A gilded Inkpurr keeps his own violet; what runs off him is molten gold.
import type { PieceSpec } from "../kit/atlas";

/** His pool, his drops and what they leave, and the beads that rise off him. */
const RUNS = /^(puddle|drop|spot|bead|(run|recoil|splash)_\d+)$/;

/** The piece a gilded one wears in this one's place. */
export const inGold = (piece: string) =>
  RUNS.test(piece) ? `${piece}_gilt` : piece;
/** The gold pieces, out of a set painted in molten gold. */
export const goldPieces = (molten: PieceSpec[]): PieceSpec[] =>
  molten
    .filter(({ name }) => RUNS.test(name))
    .map((piece) => ({ ...piece, name: inGold(piece.name) }));
