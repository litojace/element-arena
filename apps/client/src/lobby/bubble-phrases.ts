import { esc } from "../ui/components";

/**
 * A spoken line cut after each clause's punctuation, for the Lobby
 * fighter's bubble. Chinese, Japanese and Korean keep each piece whole on a
 * row where it fits (lobby.css, .lobby-phrase): a browser breaks the first
 * two anywhere, inside a word too (加载|中), and Korean at any space
 * (안 |졸았어요). The pieces joined are the line, its spaces included.
 */
export function bubblePhrases(line: string): string[] {
  // A full stop or comma of the Latin keyboard ends a clause only before a
  // space or the line's end: "3.5" stays one piece.
  return (
    line.match(
      /\s+|\S.*?(?:(?:[。，、！？…～—]|[.,!?](?=[\s.,!?…]|$))+|(?=\s*$))/gu,
    ) ?? []
  );
}

/** The line as the bubble's markup: one box, each phrase whole in it. */
export const bubbleMarkup = (line: string) =>
  `<span>${bubblePhrases(line)
    .map((piece) =>
      piece.trim() ? `<span class="lobby-phrase">${esc(piece)}</span>` : piece,
    )
    .join("")}</span>`;
