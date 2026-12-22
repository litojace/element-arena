/**
 * Where a balloon's words break into lines: a letterer's diamond (short,
 * long, short), never an orphan word, a new line at a sentence's end when
 * it costs little. Chinese and Japanese break between words, never inside
 * one, with no closing mark at a line's start and no opening one at its end.
 */

/** Text in one line per entry, and how wide each is, px. */
export interface Broken {
  lines: string[];
  widths: number[];
  /** How far from good breaks they are, of the whole line's width. */
  awkward: number;
}

const CLOSING = /^[、。，．！？!?…—ー・：；」』）】〉》”’~～,.:;)]+/u;
const OPENING = /[「『（【〈《“‘(]$/u;
/** Little words that lean on the one before them. */
const LEANS_JA = /^[ぁ-ゖー]{1,4}$/u;
const LEANS_ZH = /^[的了着过吗呢吧啊呀嘛地得们]$/u;
const SENTENCE_END = /[.!?…。！？]["”’」』]?\s*$/u;

/** The smallest runs of text a line may start or end with. */
export function piecesOf(text: string, locale: string): string[] {
  if (locale !== "ja" && !locale.startsWith("zh"))
    return text.split(/(?<=\s)/u).filter(Boolean);
  const out: string[] = [];
  const leans = locale === "ja" ? LEANS_JA : LEANS_ZH;
  const words = new Intl.Segmenter(locale, { granularity: "word" });
  for (const { segment } of words.segment(text)) {
    const last = out.at(-1);
    if (
      last !== undefined &&
      (CLOSING.test(segment) ||
        OPENING.test(last) ||
        /^[…—ー\s]+$/u.test(last) ||
        (leans.test(segment) && !SENTENCE_END.test(last)))
    )
      out[out.length - 1] = last + segment;
    else out.push(segment);
  }
  return out;
}

/** How wide a balloon is at height `y` of its half height `b`: 0 to 1. */
export const spanAt = (y: number, b: number, n: number) =>
  Math.max(0, 1 - Math.abs(y / b) ** n) ** (1 / n);

/**
 * The best way to break `pieces` into `count` lines for a balloon of
 * squareness `n`, or undefined when there are too few pieces.
 */
export function breakInto(
  pieces: string[],
  count: number,
  n: number,
  measure: (line: string) => number,
): Broken | undefined {
  if (count > pieces.length) return undefined;
  const width = new Map<number, number>();
  const wide = (from: number, to: number) => {
    const key = from * 100 + to;
    let w = width.get(key);
    if (w === undefined) {
      w = measure(pieces.slice(from, to).join("").trim());
      width.set(key, w);
    }
    return w;
  };
  // The room each line has, of the widest.
  const room = Array.from({ length: count }, (_, i) =>
    count === 1 ? 1 : spanAt(i - (count - 1) / 2, (count / 2) * 1.12, n),
  );
  let best: number[] | undefined;
  let least = Infinity;
  let awkward = 0;
  const total = wide(0, pieces.length);
  const cuts = [0];
  const walk = (line: number, cost: number, widest: number) => {
    const from = cuts[line];
    if (line === count - 1) {
      const w = wide(from, pieces.length);
      let sum = cost + Math.max(widest, w / room[line]);
      // An orphan: a last line under a third of the average.
      if (count > 1 && w < (total / count) * 0.45) sum += total * 0.16;
      if (sum < least) {
        least = sum;
        best = [...cuts, pieces.length];
        awkward = (sum - Math.max(widest, w / room[line])) / total;
      }
      return;
    }
    for (let to = from + 1; to <= pieces.length - (count - 1 - line); to++) {
      const w = wide(from, to);
      const reach = Math.max(widest, w / room[line]);
      if (cost + reach >= least) break;
      let sum = cost;
      if (SENTENCE_END.test(pieces[to - 1])) sum -= total * 0.06;
      // A sentence's first short word left hanging at a line's end.
      else if (to - from > 1 && SENTENCE_END.test(pieces[to - 2]))
        sum += total * 0.12;
      // A short sentence's last word carried over ("Don't / chase.").
      if (SENTENCE_END.test(pieces[to]) && !SENTENCE_END.test(pieces[to - 1]))
        sum += total * 0.24;
      // A lone word in a line of its own, unless it is a whole sentence.
      if (w < (total / count) * 0.5 && !SENTENCE_END.test(pieces[to - 1]))
        sum += total * 0.36;
      cuts.push(to);
      walk(line + 1, sum, reach);
      cuts.pop();
    }
  };
  walk(0, 0, 0);
  if (!best) return undefined;
  const at = best;
  const lines = at
    .slice(1)
    .map((to, i) => pieces.slice(at[i], to).join("").trim());
  return { lines, widths: lines.map(measure), awkward };
}
