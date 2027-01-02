/** Spoken lines as the words on the picture: as few captions as each takes,
 *  and every piece of it there once it is said. */
import { SAFE, type Caption } from "./captions";
import { piecesOf, type Line, type Piece } from "./speech";

/** As many letters as two lines of a caption hold. */
const FITS = 42;
/** Where one line's words differ from all others'. */
export interface Placed {
  /** The top of its first capitals. */
  y?: number;
  /** Each piece alone, on one line: two would reach down over a face. */
  onePiece?: true;
  /** So many seconds of it are breath, before its first word. */
  breathes?: number;
}
/** It starts over in another mood ("SO... ...ooh."): a caption of its own, this
 *  long after the one before it has gone. */
const turnsTo = ({ text }: Piece) => text.startsWith("..."),
  TURN = 0.18;
/** A line's pieces in as few captions as it takes: one, if all of it fits. */
function pagesOf(pieces: readonly Piece[], fits: number) {
  const pages: Piece[][] = [[]],
    long = (page: readonly Piece[]) =>
      page.map(({ text }) => text).join(" ").length;
  for (const piece of pieces) {
    const page = pages.at(-1)!;
    if (page.length && (turnsTo(piece) || long([...page, piece]) > fits))
      pages.push([piece]);
    else page.push(piece);
  }
  return pages;
}
export const captionsOf = (
  lines: readonly Line[],
  placed: Readonly<Record<string, Placed>> = {},
): Caption[] =>
  lines.flatMap((line) => {
    const { y = SAFE.top, onePiece, breathes = 0 } = placed[line.id] ?? {},
      // (Only its first word waits for its breath.)
      said = (at: number) => line.at + Math.max(at, breathes);
    return pagesOf(piecesOf(line), onePiece ? 0 : FITS).map(
      (page, i, pages): Caption => {
        const next = pages[i + 1];
        return {
          text: page.map(({ text }) => text).join(" "),
          from: said(page[0].at),
          to: next
            ? line.at + next[0].at - (turnsTo(next[0]) ? TURN : 0)
            : line.until,
          ...{ y, x: line.captionX },
          pieces: page.map(({ text, at }) => ({ text, from: said(at) })),
        };
      },
    );
  });
