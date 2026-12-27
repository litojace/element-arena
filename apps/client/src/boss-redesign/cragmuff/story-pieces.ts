// What a story comic draws of him: calm, in his first chapter's look, never
// up on his hind legs. A comic shows him far closer than the raid does, so
// his page is sharper there; without the fight's pieces it is no heavier.
import type { PieceSpec } from "../kit/atlas";
import type { Measures } from "./pieces";
import { storyFacePieces } from "./story-face";

/** Page pixels per unit, over the raid page's. */
const SHARPER = 1.7;
/** The fight's own: rearing, the later chapters' crystals, horns, hackles and angry faces, and what flies off him. */
const FIGHT_ONLY =
  /^(bodyR|over|overd|cored|rock|steam|ember|gem_open|shade)(_|$)|^horns[BF]d?_\d_[23]$|^tuft_\d_3$|^eyes_\d_(annoyed|fierce|shut)$|^mouth_\d_(sneer|snarl)$/;

/** The raid's pieces, `raid`, drawn from `measures`, and the story's faces. */
export function storyPieces(
  raid: readonly PieceSpec[],
  measures: Measures,
): PieceSpec[] {
  const pieces = raid
    .filter(({ name }) => !FIGHT_ONLY.test(name))
    .map((piece) => ({ ...piece, q: piece.q * SHARPER }));
  const { q: quality } = pieces.find(({ name }) => name === "eyes_0_idle")!;
  return [...pieces, ...storyFacePieces({ ...measures, quality })];
}
