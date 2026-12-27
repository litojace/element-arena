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
export interface Line<Speaker extends string = string> {
  id: string;
  who: Speaker;
  text: string;
  /** When the first syllable and the caption both start. */
  at: number;
  /** When the caption leaves. */
  until: number;
  syllables: readonly Syllable[];
  /** Where its words stand in the frame, if not in the usual place. */
  captionY?: number;
  /** How loud the whole line is, 1 as the voice speaks. */
  loud?: number;
}

/** Each syllable with its start in the film. */
export function timed(line: Line) {
  let at = line.at;
  return line.syllables.map((s) => {
    const start = at;
    at += s.for + (s.rest ?? 0);
    return { ...s, at: start };
  });
}
export const endOf = (line: Line) => {
  const last = timed(line).at(-1)!;
  return last.at + last.for;
};

const WIDE = new Set<Vowel>(["ah", "ay", "ow", "oh"]);
/** The mouth a speaker's lines give it at `t`, or none while it is quiet. */
export function mouthAt(
  t: number,
  who: string,
  lines: readonly Line[],
): Mouth | undefined {
  for (const line of lines) {
    if (line.who !== who) continue;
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
