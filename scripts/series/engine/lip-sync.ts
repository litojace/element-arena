/**
 * From the sounds of a line, and when each is spoken, to the mouth in every
 * frame of it, as a cartoon does it: a shape is held at least two frames, the
 * ones too short to be seen go, lips that close and big vowels never do, the
 * mouth is there a little ahead of the sound, and it closes in a pause.
 */
import {
  between,
  FORMS,
  isStressed,
  isVowel,
  shapesOf,
  type LipShape,
  type MouthForm,
} from "./lip-shapes";

/** A sound of a line: its name, from when to when in seconds from the line's
 *  first word, and how loud it is, 0 to 1 of the line's loudest
 *  (`voices/align_takes.py` writes these). */
export type SpokenSound = readonly [
  name: string,
  from: number,
  to: number,
  loud: number,
];
/** A line's words and their sounds. */
export interface SpokenWords {
  words: string;
  sounds: readonly SpokenSound[];
  /** How loud it is in each frame from its first word on, 0 to 1. */
  level: readonly number[];
}
/** The mouth in one frame of a line. */
export interface SpokenMouth {
  shape: LipShape;
  form: MouthForm;
}

/** The film frames a second a mouth is planned in. */
export const MOUTH_FPS = 30;
/** A mouth is seen this long before it is heard, in seconds. */
export const LEAD = 0.045;
/** Lips that closed ahead of their sound open only as it bursts out, so much
 *  before it ends, in seconds. */
const BURST = 0.015;
/** The mouth closes in a pause longer than this, in seconds. (A breath between
 *  two sentences can be as short as 0.12.) */
export const PAUSE = 0.11;
/** In one shorter than this the lips only meet; in a longer one the face of the
 *  beat comes back. */
export const SHORT_PAUSE = 0.3;
/** No shape is held for less, in frames. */
export const LEAST = 2;
/** One that hardly matters needs this many frames, or it goes. */
const LEAST_WEAK = 3;
/** Of a vowel and the L or R that ends it, the vowel has at least so much. */
const VOWEL_SHARE = 0.6;
/** Where a sound of two shapes goes from one into the other. */
const TURNS = 0.6;
/** How far a mouth gets toward its next shape in that shape's first frame.
 *  Lips snap shut; everything else eases. */
const EASE = 0.62;
/** An open shape held for so many frames moves with the voice, so much of its
 *  opening up and down. */
const LONG = 5;
const BREATH = 0.15;
/** How far it has closed in the frame after the last sound. */
const CLOSING = 0.6;

/** How much a shape matters when there isn't room for all. */
const enum Weight {
  weak,
  vowel,
  /** Teeth on the lip, and the pucker of a W: what tells the word. */
  marked,
  big,
  lips,
}
interface Held {
  shape: LipShape;
  /** In frames; whole ones once it is planned. */
  from: number;
  to: number;
  weight: Weight;
  loud: number;
}
const weightOf = (sound: string, shape: LipShape): Weight => {
  if (shape === "closed") return Weight.lips;
  if (isStressed(sound)) return Weight.big;
  if (shape === "bite" || sound === "W") return Weight.marked;
  return isVowel(sound) ? Weight.vowel : Weight.weak;
};

/** The sounds, phrase by phrase: a pause parts two. */
function phrasesOf(sounds: readonly SpokenSound[]) {
  const phrases: SpokenSound[][] = [];
  let end = -Infinity;
  for (const sound of sounds) {
    if (sound[1] - end > PAUSE) phrases.push([]);
    phrases.at(-1)!.push(sound);
    end = sound[2];
  }
  return phrases;
}
/** An aligner can't tell where a vowel turns into the L or R after it; the eye
 *  wants the vowel. */
function vowelsKeepTheirRoom(sounds: readonly SpokenSound[]) {
  const roomy = sounds.map((it) => [...it] as [string, number, number, number]);
  for (let i = 1; i < roomy.length; i++) {
    const [before, it] = [roomy[i - 1], roomy[i]];
    if (!isStressed(before[0]) || !["L", "R"].includes(it[0])) continue;
    const turn = before[1] + (it[2] - before[1]) * VOWEL_SHARE;
    if (before[2] < turn) before[2] = it[1] = turn;
  }
  return roomy;
}
/** A W is its pucker: it is seen, if the vowel after it starts later for it. */
function puckersAreSeen(sounds: readonly SpokenSound[]) {
  const seen = sounds.map((it) => [...it] as [string, number, number, number]);
  const least = (LEAST + 0.01) / MOUTH_FPS;
  seen.forEach((it, i) => {
    const next = seen[i + 1];
    if (it[0] !== "W" || !next || !isVowel(next[0])) return;
    const ends = it[1] + least;
    if (it[2] < ends && next[2] - ends >= least) it[2] = next[1] = ends;
  });
  return seen;
}
/** An H is only breath: at a phrase's start it is breathed through the mouth of
 *  the vowel after it. */
function breathedOpen(phrase: readonly SpokenSound[]): readonly SpokenSound[] {
  const [h, vowel, ...rest] = phrase;
  if (h[0] !== "HH" || !vowel) return phrase;
  return [[vowel[0], h[1], vowel[2], vowel[3]], ...rest];
}
/** Each shape of a phrase, end to end, in frames that aren't whole yet. */
function shapesIn(phrase: readonly SpokenSound[]): Held[] {
  const roomy = puckersAreSeen(vowelsKeepTheirRoom(breathedOpen(phrase)));
  const held = roomy.flatMap(([sound, a, b, loud]) => {
    const from = (a - LEAD) * MOUTH_FPS,
      to = (b - LEAD) * MOUTH_FPS,
      shapes = shapesOf(sound),
      turn = shapes.length > 1 ? from + (to - from) * TURNS : to;
    return shapes.map((shape, i) => ({
      ...{ shape, loud, from: i ? turn : from, to: i ? to : turn },
      weight: i ? Weight.weak : weightOf(sound, shape),
    }));
  });
  held.forEach((it, i) => {
    const next = held[i + 1];
    if (!next) return;
    // What no sound fills is held by the one before.
    if (it.shape === "closed") next.from = it.to + (LEAD - BURST) * MOUTH_FPS;
    it.to = next.from;
  });
  return held;
}
/** Two alike in a row are one. */
function joinedUp(row: readonly Held[]) {
  const out: Held[] = [];
  for (const it of row) {
    const last = out.at(-1);
    if (last?.shape !== it.shape) out.push({ ...it });
    else
      Object.assign(last, {
        to: it.to,
        weight: Math.max(last.weight, it.weight),
        loud: Math.max(last.loud, it.loud),
      });
  }
  return out;
}
const long = (it: Held) => it.to - it.from;
const needs = (it: Held) => (it.weight === Weight.weak ? LEAST_WEAK : LEAST);
/** Lets go of the shapes there is no room for, the least of them first. */
function onlyTheSeen(row: readonly Held[]) {
  let kept = joinedUp(row);
  for (;;) {
    const short = kept
      .filter((it) => it.weight < Weight.big && long(it) < needs(it))
      .sort((a, b) => a.weight - b.weight || long(a) - long(b))[0];
    if (!short || kept.length === 1) return kept;
    const i = kept.indexOf(short),
      before = kept[i - 1],
      after = kept[i + 1];
    // Its time goes to whoever is next to it, half each; but lips that close
    // and big vowels start when they are heard to, not sooner.
    const middle = (short.from + short.to) / 2;
    const waits = after && after.weight >= Weight.big;
    const turn = !before
      ? short.from
      : !after || waits
        ? short.to
        : before.shape === "closed"
          ? short.from
          : middle;
    if (before) before.to = turn;
    if (after) after.from = turn;
    kept = joinedUp(kept.filter((it) => it !== short));
  }
}
/** Whole frames, none held for less than LEAST: a short one takes its time
 *  from the neighbor that has more to spare. */
function wholeFrames(row: readonly Held[]) {
  const edges = [...row.map((it) => it.from), row.at(-1)!.to].map(Math.round);
  for (let i = 0; i < row.length; i++) {
    while (edges[i + 1] - edges[i] < LEAST) {
      const before = i ? edges[i] - edges[i - 1] : Infinity,
        after = i + 2 < edges.length ? edges[i + 2] - edges[i + 1] : Infinity;
      // (Where both are as short as can be, all that follows waits a frame.)
      if (after > LEAST && (after >= before || before <= LEAST)) edges[i + 1]++;
      else if (before > LEAST) edges[i]--;
      else for (let k = i + 1; k < edges.length; k++) edges[k]++;
    }
  }
  return row.map((it, i) => ({ ...it, from: edges[i], to: edges[i + 1] }));
}

/** As loud as it is said, so far it opens: the soft words of a line move the
 *  mouth too, but less. */
const opened = (form: MouthForm, loud: number): MouthForm => ({
  ...form,
  open: form.open * (0.62 + 0.38 * Math.sqrt(loud)),
});

const MOVES: ReadonlySet<LipShape> = new Set([
  "half",
  "wide",
  "round",
  "pucker",
]);
/** How much further, or less far, a held shape opens in each of its frames: a
 *  long vowel swells and sinks with the voice, softly. */
function breaths(
  { shape, from, to }: Held,
  level: readonly number[],
): (frame: number) => number {
  if (to - from < LONG || !MOVES.has(shape)) return () => 1;
  const around = (frame: number) => {
    const near = [-2, -1, 0, 1, 2].map((by) => level[frame + by] ?? 0);
    return near.reduce((a, b) => a + b) / near.length;
  };
  const heard = Array.from({ length: to - from }, (_, i) => around(from + i)),
    low = Math.min(...heard),
    range = Math.max(...heard) - low;
  if (range <= 0) return () => 1;
  return (frame) =>
    1 + BREATH * (((heard[frame - from] - low) / range) * 2 - 1);
}

/** Lips together from one phrase's end to the next one's start: after a frame
 *  of closing, if there is room for it. */
function lipsMeet(frames: Map<number, SpokenMouth>, end: number, next: number) {
  const from = next - end > LEAST ? end + 1 : end;
  for (let frame = from; frame < next; frame++)
    frames.set(frame, { shape: "closed", form: FORMS.closed });
}

/** The mouth in every frame from the line's first word (frame 0), and those
 *  just before it; none where it rests. */
export type LipFrames = ReadonlyMap<number, SpokenMouth>;
export function lipFrames({
  sounds,
  level,
}: Pick<SpokenWords, "sounds" | "level">): LipFrames {
  const frames = new Map<number, SpokenMouth>();
  let ended: { sound: number; frame: number } | undefined;
  for (const phrase of phrasesOf(sounds)) {
    const row = shapesIn(phrase);
    if (!row.length) continue;
    let mouth = FORMS.closed;
    const planned = wholeFrames(onlyTheSeen(row));
    if (ended && phrase[0][1] - ended.sound < SHORT_PAUSE)
      lipsMeet(frames, ended.frame, planned[0].from);
    for (const held of planned) {
      const { shape, from, to, loud } = held,
        breath = breaths(held, level),
        full = opened(FORMS[shape], loud);
      for (let frame = from; frame < to; frame++) {
        const target = { ...full, open: full.open * breath(frame) };
        const eases = frame === from && shape !== "closed";
        mouth = eases ? between(mouth, target, EASE) : target;
        frames.set(frame, { shape, form: mouth });
      }
    }
    const last = planned.at(-1)!;
    if (last.shape !== "closed" && !frames.has(last.to))
      frames.set(last.to, {
        shape: last.shape,
        form: between(mouth, FORMS.closed, CLOSING),
      });
    ended = { sound: phrase.at(-1)![2], frame: last.to };
  }
  return frames;
}
