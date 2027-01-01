/** What is said in each shot, on the shot's own clock, with its reading. */
import type { CharacterId } from "@arena/shared";
import type { Caption } from "../../../engine/captions";
import { SAFE } from "../../../engine/captions";
import type { SpokenWords } from "../../../engine/lip-sync";
import {
  piecesOf,
  withSounds,
  withTake,
  type Line,
  type Piece,
  type Said,
  type Take,
} from "../../../engine/speech";
import type { TimedShot } from "../plan/timed";
import sounds from "../takes/sounds.json";
import takes from "../takes/takes.json";

const TAKES = withSounds(
  takes as unknown as Readonly<Record<string, Take>>,
  sounds as unknown as Readonly<Record<string, SpokenWords>>,
);
/** How a line is said, where it isn't simply spoken. */
const SAID: Readonly<Record<string, Said>> = {
  ...{ "ep2-01-voltkit": "shouted", "into-the-oven": "shouted" },
  ...{ "not-butter": "shouted", choo: "shouted", "my-oven": "shouted" },
  ...{ "ep2-15-voltkit": "shouted", "ep2-17-voltkit": "shouted" },
  ...{ sorry: "shouted", "ep2-07-pyranda": "whispered" },
  ...{ "nobody-move": "whispered", "wasnt-going": "whispered" },
};
/** The middle of its words, where the usual place would cover somebody. */
const MIDDLE: Readonly<Record<string, number>> = {
  ...{ choo: 440, "my-oven": 484 },
};
/** Pieces that don't come where a pause ends, each from its own sound on: a
 *  sneeze isn't read before it comes. */
const PIECES: Readonly<Record<string, readonly Piece[]>> = {
  choo: [
    { text: "Ah... ah...", at: 0 },
    { text: "CHOO!", at: 1.62 },
  ],
  // (A long s first, while Voltkit is still on its way in.)
  "ep2-21-voltkit": [
    { text: "So...", at: 0.35 },
    { text: "you didn't order a box?", at: 1.54 },
  ],
};
/** How long words stay after the last of them is said. */
const LINGERS = 0.35;

export function linesIn({ lines, lasts }: TimedShot): Line<CharacterId>[] {
  return lines.map(({ id, who, text, from }, i) => {
    const line = withTake<Line<CharacterId>>(
        {
          ...{ id, text, at: 0, until: 0, said: SAID[id] },
          who: who.toLowerCase() as CharacterId,
          captionX: MIDDLE[id],
        },
        TAKES,
      ),
      { lead, seconds } = line.take!,
      at = from + lead,
      next = lines[i + 1];
    return {
      ...{ ...line, at },
      until: Math.min(next?.from ?? lasts, at + seconds + LINGERS),
    };
  });
}
/** As many letters as two lines of a caption hold. */
const FITS = 42;
/** It starts over in another mood ("SO... ...ooh."): a caption of its own, this
 *  long after the one before it has gone. */
const turnsTo = ({ text }: Piece) => text.startsWith("..."),
  TURN = 0.18;
/** A line's pieces in as few captions as it takes: one, if all of it fits. */
function pagesOf(pieces: readonly Piece[]) {
  const pages: Piece[][] = [[]],
    long = (page: readonly Piece[]) =>
      page.map(({ text }) => text).join(" ").length;
  for (const piece of pieces) {
    const page = pages.at(-1)!;
    if (page.length && (turnsTo(piece) || long([...page, piece]) > FITS))
      pages.push([piece]);
    else page.push(piece);
  }
  return pages;
}
export const captionsOf = (lines: readonly Line[]): Caption[] =>
  lines.flatMap((line) =>
    pagesOf(PIECES[line.id ?? ""] ?? piecesOf(line)).map(
      (page, i, pages): Caption => {
        const next = pages[i + 1];
        return {
          text: page.map(({ text }) => text).join(" "),
          from: line.at + page[0].at,
          to: next
            ? line.at + next[0].at - (turnsTo(next[0]) ? TURN : 0)
            : line.until,
          ...{ y: SAFE.top, x: line.captionX },
          pieces: page.map(({ text, at }) => ({ text, from: line.at + at })),
        };
      },
    ),
  );
