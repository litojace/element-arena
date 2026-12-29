/**
 * What a line is made of, shared by the sound that speaks it and the mouth
 * that moves with it, so the two can't drift apart.
 */
import type { Mouth } from "./talking-heads";

/** A line as it was read (`voices/measure_takes.py` writes these). Its times
 *  are in seconds from its first word. */
export interface Take {
  seconds: number;
  /** What its file holds before the first word: how long. */
  lead: number;
  /** Where each phrase starts and ends. */
  phrases: readonly (readonly [number, number])[];
  /** A letter a film frame: `.` quiet, `s` a small mouth, `o` open. */
  mouth: string;
}
const MOUTHS: Record<string, Mouth | undefined> = { s: "small", o: "open" };
/** The film frames a second that `mouth` is written in. */
const MOUTH_FPS = 30;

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

/** The mouth a speaker's lines give it at `t`, or none while it is quiet. */
export function mouthAt(
  t: number,
  who: string,
  lines: readonly Line[],
): Mouth | undefined {
  for (const line of lines) {
    if (line.who !== who) continue;
    const frame = Math.floor((t - line.at) * MOUTH_FPS + 1e-6);
    const mouth = MOUTHS[takeOf(line).mouth[frame]];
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
