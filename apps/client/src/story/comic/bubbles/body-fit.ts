/**
 * The ovals that hold a line of dialogue: one for each number of lines it
 * can break into, as snug and as well shaped as the words allow.
 */
import { breakInto, type Broken } from "./line-breaks";
import { spanAt } from "./oval";
import type { Speech } from "./speech";
import { VOICE_LOOKS } from "./voices";

/** Most lines in a bubble. */
export const MOST_LINES = 4;
/** Clear px round the words, at 12 px letters. */
const ROOM = { side: 7, over: 5 };
/** The width to height a bubble likes best (rounder round four lines, or it
 *  is wide paper with a column in it), and the most and least it may be. */
const SHAPE = { best: 1.95, ofFour: 1.5, widest: 3.2, narrowest: 1.05 };
/** Empty paper over a single line reads as a hole, from this many px of it. */
const SNUG = 6;
/** A word's letters reach this share of a line's height from its middle. */
const LETTERS = 0.4;

export interface Fit {
  words: Broken;
  /** The oval's half width and half height, px. */
  a: number;
  b: number;
  /** How far from well shaped it is. */
  cost: number;
}

/** What an oval's shape and its words' breaks cost. */
function shapeCost(
  a: number,
  b: number,
  words: Broken,
  { unit, lineHeight }: Speech,
) {
  const ratio = a / b;
  const count = words.lines.length;
  const best = count === MOST_LINES ? SHAPE.ofFour : SHAPE.best;
  const average = words.widths.reduce((sum, w) => sum + w, 0) / count;
  return (
    (a * b * 0.0042) / unit ** 2 +
    16 * Math.abs(Math.log(ratio / best)) ** 1.5 +
    (ratio < SHAPE.narrowest ? 30 : 0) +
    Math.max(0, ratio - SHAPE.widest) * 24 +
    (count === MOST_LINES ? 5 : 0) +
    (count === 1 ? Math.max(0, (b - lineHeight / 2) / unit - SNUG) * 3 : 0) +
    words.awkward * 70 +
    // A short line stays whole.
    (count > 1 ? Math.max(0, 52 - average / unit) * 0.45 : 0)
  );
}

/** The best oval round `words`, trying it flatter and rounder. */
function ovalRound(words: Broken, speech: Speech): Fit {
  const { unit, lineHeight } = speech;
  const { air } = VOICE_LOOKS[speech.voice];
  const side = (ROOM.side + air * 0.5) * unit,
    over = (ROOM.over + air * 0.35) * unit;
  const count = words.lines.length;
  const tall = (count * lineHeight) / 2;
  let best: Fit | undefined;
  for (let b = tall + over; b < tall + over + lineHeight * 1.6; b += 1) {
    const a = Math.max(
      ...words.widths.map((width, i) => {
        const middle = Math.abs(i - (count - 1) / 2) * lineHeight;
        return (width / 2 + side) / spanAt(middle + lineHeight * LETTERS, b);
      }),
    );
    const cost = shapeCost(a, b, words, speech);
    if (!best || cost < best.cost) best = { words, a, b, cost };
  }
  return best!;
}

export function fitsOf(speech: Speech): Fit[] {
  const out: Fit[] = [];
  for (let count = 1; count <= MOST_LINES; count++) {
    const words = breakInto(speech.pieces, count, speech.measure);
    if (!words) break;
    out.push(ovalRound(words, speech));
  }
  return out;
}
