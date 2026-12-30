/**
 * What a line is made of, shared by the sound that speaks it and the mouth
 * that moves with it, so the two can't drift apart.
 */
import {
  lipFrames,
  MOUTH_FPS,
  type LipFrames,
  type SpokenMouth,
  type SpokenWords,
} from "./lip-sync";
import type { Mouth } from "./talking-heads";

/** A line as it was read (`voices/measure_takes.py` writes these). Its times
 *  are in seconds from its first word. */
export interface Take {
  seconds: number;
  /** What its file holds before the first word: how long. */
  lead: number;
  /** Where each phrase starts and ends. */
  phrases: readonly (readonly [number, number])[];
  /** A letter a film frame: `.` quiet, `s` a small mouth, `o` open. What moves
   *  the mouth when nobody has said which sounds the line is made of. */
  mouth: string;
  /** Its words' sounds, and when each is spoken (`voices/align_takes.py`). */
  spoken?: SpokenWords;
}
const MOUTHS: Record<string, Mouth | undefined> = { s: "small", o: "open" };

/** How a line is said: how loud it is in the mix, in dB (sound/takes.ts). */
export type Said = "spoken" | "whispered" | "shouted";

export interface Line<Speaker extends string = string> {
  id: string;
  who: Speaker;
  text: string;
  /** When its first word and the caption both start. */
  at: number;
  /** When the caption leaves. */
  until: number;
  /** The caption is up so long before the first word: of a long line that the
   *  next one follows closely, to be read twice. */
  early?: number;
  /** Plainly spoken if it says nothing. */
  said?: Said;
  /** So much louder than it was leveled, in dB, where its reading comes out
   *  beside its speaker's others (check-voices.mts tells). */
  lifted?: number;
  /** Hard to hear as it was read: what is behind it steps back further. */
  faint?: boolean;
  /** Where its words stand in the frame, if not in the usual place. */
  captionY?: number;
  /** The middle of its words, toward who says them, if not in the picture's:
   *  so that two who say the same are not read as one. */
  captionX?: number;
  /** Its reading; the episode gives each line its own. */
  take?: Take;
}
/** When its caption comes. */
export const captionFrom = ({ at, early = 0 }: Pick<Line, "at" | "early">) =>
  at - early;
export function takeOf(line: Line): Take {
  if (!line.take) throw new Error(`"${line.id}" has no take`);
  return line.take;
}
/** The line with the reading that has its name. */
export function withTake<L extends Line>(
  line: L,
  takes: Readonly<Record<string, Take>>,
): L {
  const take = takes[line.id];
  if (!take) throw new Error(`No take of "${line.id}"`);
  return { ...line, take };
}
/** The takes with the sounds of their words (`takes/sounds.json`), so that
 *  mouths say the words. */
export function withSounds(
  takes: Readonly<Record<string, Take>>,
  sounds: Readonly<Record<string, SpokenWords>>,
): Record<string, Take> {
  return Object.fromEntries(
    Object.entries(takes).map(([id, take]) => {
      const spoken = sounds[id];
      if (!spoken)
        throw new Error(`No sounds of "${id}": run voices/align_takes.py`);
      return [id, { ...take, spoken }];
    }),
  );
}

/** How far a mouth opens, and how wide it is, as a line is said. */
const AS_SAID: Record<Said, { open: number; wide: number }> = {
  whispered: { open: 0.62, wide: 0.86 },
  spoken: { open: 1, wide: 1 },
  shouted: { open: 1.3, wide: 1.08 },
};
/** Each reading's mouths, planned once. */
const planned = new WeakMap<SpokenWords, LipFrames>();
function framesOf(spoken: SpokenWords) {
  const frames = planned.get(spoken) ?? lipFrames(spoken);
  planned.set(spoken, frames);
  return frames;
}
/** The mouth a line gives its speaker in its `frame`, counted from its first
 *  word; none where it rests. */
function mouthOf(line: Line, frame: number): Mouth | SpokenMouth | undefined {
  const take = takeOf(line);
  if (!take.spoken) return MOUTHS[take.mouth[frame]];
  const mouth = framesOf(take.spoken).get(frame);
  if (!mouth) return undefined;
  const { open, wide } = AS_SAID[line.said ?? "spoken"],
    { form } = mouth;
  return {
    ...mouth,
    form: { ...form, open: form.open * open, wide: form.wide * wide },
  };
}

/** The mouth a speaker's lines give it at `t`, or none while it is quiet. */
export function mouthAt(
  t: number,
  who: string,
  lines: readonly Line[],
): Mouth | SpokenMouth | undefined {
  for (const line of lines) {
    if (line.who !== who) continue;
    const frame = Math.floor((t - line.at) * MOUTH_FPS + 1e-6);
    const mouth = mouthOf(line, frame);
    if (mouth) return mouth;
  }
  return undefined;
}

/** A piece of a line that is said in one go, and when: seconds from the line's
 *  first word. */
export interface Piece {
  text: string;
  at: number;
}
/** After a sentence, or a breath in one ("Wait…"), before the next word. */
const BREAKS = /(?<=\S[.!?…][”"]?)\s+/;
const letters = (text: string) => text.replace(/[^\p{L}]/gu, "").length;
/**
 * A line in the pieces it is said in. As many as it was read in phrases: each
 * starts with its own. Else each starts with the phrase nearest to where it
 * would be if every letter took as long; or right there, in one breath.
 */
export function piecesOf({ text, take }: Line): Piece[] {
  const parts = text.split(BREAKS);
  if (!take || parts.length === 1) return [{ text, at: 0 }];
  const starts = take.phrases.map(([from]) => from),
    all = letters(text);
  let before = 0,
    free = starts.slice(1);
  return parts.map((part, i) => {
    const due = (take.seconds * before) / all;
    before += letters(part);
    if (i === 0) return { text: part, at: 0 };
    if (starts.length === parts.length) return { text: part, at: starts[i] };
    const near = Math.min(...free.map((at) => Math.abs(at - due))),
      at = free.find((it) => Math.abs(it - due) === near) ?? due;
    free = free.filter((it) => it > at);
    return { text: part, at };
  });
}
