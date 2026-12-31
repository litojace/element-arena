/**
 * Where a bubble's words break into lines: a letterer's diamond (short,
 * long, short), never an orphan word, a new line at a sentence's end when
 * it costs little. Chinese and Japanese break between words, never inside
 * one, with no closing mark at a line's start and no opening one at its end.
 */
import { spanAt } from "./oval";
import { WHOLE_WORDS } from "./whole-words";

export interface Broken {
  lines: string[];
  /** Each line's width, px. */
  widths: number[];
  /** How far from good breaks they are, as a share of the words' width. */
  awkward: number;
}

const CLOSING = /^[、。，．！？!?…—ー・：；」』）】〉》”’~～,.:;)]+/u;
const OPENING = /[「『（【〈《“‘(]$/u;
const ONLY_MARKS = /^[…—ー\s]+$/u;
const PAUSED = /…\s*$/u;
const SENTENCE_END = /[.!?…。！？]["”’」』]?\s*$/u;
const COMMA = /[、，]\s*$/u;
/** Little words that lean on the one before them (never over its mark), */
const LEANS_BACK: Record<string, RegExp> = {
  ja: /^[ぁ-ゖー]{1,4}$/u,
  "zh-Hans": /^[的了着过吗呢吧啊呀嘛地得们]$/u,
};
/** and those that lean on the one after (この子, もう一回, お日さま,
 *  那个). */
const LEANS_ON: Record<string, RegExp> = {
  ja: /(?:[こそあど]の|もう)$|^お$/u,
  "zh-Hans": /[这那哪][个只]?$/u,
};

/** A number, and the rest of it or the one sign it counts (三百十二匹, 何日). */
const NUMBER = /[\d一二三四五六七八九十百千万何几两数]$/u;
const COUNTED = /^(?:\p{Script=Han}|[一二三四五六七八九十百千万]+)$/u;

/** After a space, but never a no-break one (Kế hoạch B). */
const BREAKING_SPACE = /(?<=[^\S\u00a0])/u;
/** A plan's letter and its plan (プランA, A计划). */
const LETTER = /^[A-Z]$/u;
const lettered = (last: string, segment: string, locale: string) =>
  locale === "ja"
    ? LETTER.test(segment) && /\p{Script=Katakana}$/u.test(last)
    : LETTER.test(last) && /^\p{Script=Han}/u.test(segment);

/** A polite お begins its word: it never leans back on the one before. */
const POLITE = /^お$/u;

/** A one-sign verb and what can't be done with it (听不见, 吃不完). */
const VERB = /^\p{Script=Han}$/u;
const CANNOT = /^不[见到了完住]/u;

/** One Chinese sign and its mark (令：, 钟，) don't start a line, cut off
 *  from the words they end (王室有令). */
const LONE_END = /^\p{Script=Han}[、。，．！？!?…—：；]+$/u;
const ENDS_IN_MARK = /[\p{P}\s]$/u;
const cutOffEnd = (piece: string, next: string) =>
  LONE_END.test(next) && !ENDS_IN_MARK.test(piece);
/** One Japanese kanji before more of them is the start of their word
 *  (乗 + 組員名簿). */
const cutOffStart = (piece: string, next: string) =>
  /^\p{Script=Han}$/u.test(piece) && /^\p{Script=Han}/u.test(next);

/** Join, from the end, each two pieces that are `one`. */
function joinWhere(
  pieces: string[],
  one: (piece: string, next: string) => boolean,
) {
  for (let i = pieces.length - 1; i > 0; i--)
    if (one(pieces[i - 1], pieces[i]))
      pieces.splice(i - 1, 2, pieces[i - 1] + pieces[i]);
}

/** The pieces, with none ending inside a word that stays whole. */
function keepWhole(pieces: readonly string[], words: readonly string[]) {
  const text = pieces.join("");
  const inside = new Set<number>();
  for (const word of words)
    for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + 1))
      for (let i = 1; i < word.length; i++) inside.add(at + i);
  const out: string[] = [];
  let at = 0;
  for (const piece of pieces) {
    if (inside.has(at)) out[out.length - 1] += piece;
    else out.push(piece);
    at += piece.length;
  }
  return out;
}

/** The smallest runs of text a line may start or end with. */
export function piecesOf(text: string, locale: string): string[] {
  const back = LEANS_BACK[locale];
  if (!back) return text.split(BREAKING_SPACE).filter(Boolean);
  const out: string[] = [];
  const words = new Intl.Segmenter(locale, { granularity: "word" });
  for (const { segment } of words.segment(text)) {
    const last = out.at(-1);
    // (A pause after a sentence begins the next one: …近い, not 終わり！….
    // The second half of one, ……, stays with its first.)
    const pauses =
      last !== undefined &&
      ONLY_MARKS.test(segment) &&
      SENTENCE_END.test(last) &&
      !PAUSED.test(last);
    const joins =
      last !== undefined &&
      !pauses &&
      (CLOSING.test(segment) ||
        OPENING.test(last) ||
        ONLY_MARKS.test(last) ||
        LEANS_ON[locale].test(last) ||
        (NUMBER.test(last) && COUNTED.test(segment)) ||
        (VERB.test(last) && CANNOT.test(segment)) ||
        lettered(last, segment, locale) ||
        (back.test(segment) &&
          !POLITE.test(segment) &&
          !SENTENCE_END.test(last) &&
          !COMMA.test(last)));
    if (joins) out[out.length - 1] = last + segment;
    else out.push(segment);
  }
  joinWhere(out, locale === "zh-Hans" ? cutOffEnd : cutOffStart);
  // A pause with nothing after it stays with the words before.
  if (out.length > 1 && ONLY_MARKS.test(out.at(-1)!)) {
    const pause = out.pop()!;
    out[out.length - 1] += pause;
  }
  return keepWhole(out, WHOLE_WORDS[locale] ?? []);
}

/** What bad breaks cost, as shares of the whole text's width. */
const COST = {
  /** A last line much shorter than the others. */
  orphan: 0.16,
  /** A line ending where a sentence does (welcome, so under 0). */
  atSentenceEnd: -0.06,
  /** A sentence's first word left hanging at a line's end. */
  hanging: 0.22,
  /** A sentence's last word carried over alone ("Don't / chase."). */
  carried: 0.24,
  /** A lone short word in a line of its own, not a whole sentence. */
  alone: 0.36,
  /** A word to a line, three lines or more: a column, not a bubble. */
  column: 0.3,
};

/**
 * The best way to break `pieces` into `count` lines inside an oval, or
 * undefined when there are too few pieces.
 */
export function breakInto(
  pieces: readonly string[],
  count: number,
  measure: (line: string) => number,
): Broken | undefined {
  if (count > pieces.length) return undefined;
  const line = (from: number, to: number) =>
    pieces.slice(from, to).join("").trim();
  const known = new Map<number, number>();
  const wide = (from: number, to: number) => {
    const key = from * 1000 + to;
    let width = known.get(key);
    if (width === undefined) known.set(key, (width = measure(line(from, to))));
    return width;
  };
  const total = wide(0, pieces.length);
  const average = total / count;
  /** The room each line has in an oval, of the widest's. */
  const room = Array.from({ length: count }, (_, i) =>
    count === 1 ? 1 : spanAt(i - (count - 1) / 2, (count / 2) * 1.12),
  );
  /** What ending a line before piece `to` costs, the line begun at `from`. */
  const breakCost = (from: number, to: number) => {
    const ends = SENTENCE_END.test(pieces[to - 1]);
    let cost = 0;
    if (ends) cost += COST.atSentenceEnd;
    else if (to - from > 1 && SENTENCE_END.test(pieces[to - 2]))
      cost += COST.hanging;
    if (!ends && SENTENCE_END.test(pieces[to])) cost += COST.carried;
    // (A sentence's first word by itself is one sooner: ¡Por / orden real!)
    const begins = to - from === 1 && SENTENCE_END.test(pieces[from - 1] ?? "");
    if (!ends && wide(from, to) < average * (begins ? 1 : 0.6))
      cost += COST.alone;
    return cost * total;
  };
  let best: { cuts: number[]; sum: number; reach: number } | undefined;
  const cuts = [0];
  const walk = (index: number, cost: number, widest: number) => {
    const from = cuts[index];
    if (index === count - 1) {
      const width = wide(from, pieces.length);
      const reach = Math.max(widest, width / room[index]);
      const orphan = count > 1 && width < average * 0.45;
      const sum = cost + reach + (orphan ? COST.orphan * total : 0);
      if (!best || sum < best.sum)
        best = { cuts: [...cuts, pieces.length], sum, reach };
      return;
    }
    const last = pieces.length - (count - 1 - index);
    for (let to = from + 1; to <= last; to++) {
      const reach = Math.max(widest, wide(from, to) / room[index]);
      // (Nothing later wins back more than a few sentence ends.)
      if (best && cost + reach + count * COST.atSentenceEnd * total >= best.sum)
        break;
      cuts.push(to);
      walk(index + 1, cost + breakCost(from, to), reach);
      cuts.pop();
    }
  };
  const column = count > 2 && count === pieces.length;
  walk(0, column ? COST.column * total : 0, 0);
  if (!best) return undefined;
  const { cuts: at, sum, reach } = best;
  const lines = at.slice(1).map((to, i) => line(at[i], to));
  return {
    lines,
    widths: at.slice(1).map((to, i) => wide(at[i], to)),
    awkward: (sum - reach) / total,
  };
}
