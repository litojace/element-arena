/**
 * A coin amount inside a line ("You beat a rival! +20 coins"): the game's own
 * coin in front of the amount, in place of the word (owner, 30 Dec 2026). Each
 * translation marks its own amount and word, whatever their order:
 * "[coins]+{coins} coins[/coins]". The word stays for a screen reader, so the
 * line still says all of it. themes/poster/coin-words.css draws it.
 */
import { coinIcon } from "../menu-icons";
import { esc } from "./components";

const MARK = /\[coins\](.*?)\[\/coins\]/g;
/** What stands before the amount, the amount ("+1,600"), and what follows. */
const AMOUNT = /^(\D*?)(\+?\d(?:[\d.,\s]*\d)?)(.*)$/;

const unseen = (words: string) =>
  words ? `<span class="sr-only">${esc(words)}</span>` : "";

function amount(words: string, alone: boolean) {
  const found = AMOUNT.exec(words);
  if (!found) return esc(words);
  const [, before, sum, after] = found;
  return `<span class="coin-words${alone ? " is-alone" : ""}">${unseen(before)}${coinIcon()}${esc(sum)}${unseen(after)}</span>`;
}

/** The line as HTML, everything in it escaped. */
export function coinWords(line: string): string {
  let html = "",
    from = 0;
  for (const found of line.matchAll(MARK)) {
    html +=
      esc(line.slice(from, found.index)) + amount(found[1], found[0] === line);
    from = found.index + found[0].length;
  }
  return html + esc(line.slice(from));
}

/** The line in words only: what `coinWords` reads as. */
export const plainCoinWords = (line: string) => line.replace(MARK, "$1");
