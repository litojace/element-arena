/**
 * What a line is made of, shared by the sound that speaks it and the mouth
 * that moves with it: the same syllables, so the two can't drift apart.
 */
import type { Mouth } from "./talking-heads";

/** How a syllable starts. */
export type Onset = "none" | "stop" | "voiced" | "nasal" | "hiss" | "glide";
/** The vowels a babble needs, by the sound they are in English. */
export type Vowel =
  | "ah" // box
  | "uh" // what
  | "ih" // it
  | "eh" // again
  | "ay" // say
  | "ee" // me
  | "oh" // don't
  | "ow"; // polite's "i", opened wide
export interface Syllable {
  onset: Onset;
  vowel: Vowel;
  /** Seconds it sounds, and seconds of nothing after it. */
  for: number;
  rest?: number;
  /** Its pitch at its start and end, in semitones about the voice's own. */
  pitch: readonly [number, number];
  /** What closes it: heard at the start of its rest. */
  ends?: "stop" | "hiss" | "nasal";
  /** How loud, 1 as the voice speaks. */
  loud?: number;
}
/** A line read with real words and kept as a recording of the model's voice
 *  (`voices/make_takes.py` writes these). */
export interface Take {
  seconds: number;
  /** A breath before the first word: how long. */
  lead: number;
  /** When its last word starts, and the pitch it ends on. */
  lastWordAt: number;
  endsOnHz: number;
  /** A letter a film frame: `.` quiet, `s` a small mouth, `o` open. */
  mouth: string;
}
const MOUTHS: Record<string, Mouth | undefined> = { s: "small", o: "open" };
/** The film frames a second that `mouth` is written in. */
const MOUTH_FPS = 30;

export interface Line<Speaker extends string = string> {
  id: string;
  who: Speaker;
  text: string;
  /** When the first syllable and the caption both start. */
  at: number;
  /** When the caption leaves. */
  until: number;
  /** How it is babbled; a line only ever read in words has none. */
  syllables?: readonly Syllable[];
  /** Where its words stand in the frame, if not in the usual place. */
  captionY?: number;
  /** How loud the whole line is, 1 as the voice speaks. */
  loud?: number;
  /** Its reading in real words; without one it is babble. */
  take?: Take;
}

/** Each syllable with its start in the film. */
export function timed(line: Line) {
  let at = line.at;
  return (line.syllables ?? []).map((s) => {
    const start = at;
    at += s.for + (s.rest ?? 0);
    return { ...s, at: start };
  });
}

const WIDE = new Set<Vowel>(["ah", "ay", "ow", "oh"]);
/** The mouth a speaker's lines give it at `t`, or none while it is quiet. */
export function mouthAt(
  t: number,
  who: string,
  lines: readonly Line[],
): Mouth | undefined {
  for (const line of lines) {
    if (line.who !== who) continue;
    if (line.take) {
      const mouth =
        MOUTHS[line.take.mouth[Math.floor((t - line.at) * MOUTH_FPS + 1e-6)]];
      if (mouth) return mouth;
      continue;
    }
    for (const s of timed(line)) {
      if (t < s.at || t >= s.at + s.for) continue;
      const k = (t - s.at) / s.for;
      // Opens on the vowel and closes toward the next sound.
      if (k < 0.16 || k > 0.84) return "small";
      return WIDE.has(s.vowel) ? "open" : k > 0.3 && k < 0.7 ? "open" : "small";
    }
  }
  return undefined;
}
