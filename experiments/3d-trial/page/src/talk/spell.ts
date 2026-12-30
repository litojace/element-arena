import type { SoundShape } from "../hero/mouth-shape";

/** One sound of a line: what his lips do, for how long, and how many letters it takes with it. */
export interface Beat {
  /** null: silent. */
  sound: SoundShape | null;
  seconds: number;
  letters: number;
}

const VOWEL = 0.115,
  CONSONANT = 0.055,
  GAP = 0.045,
  COMMA = 0.2,
  STOP = 0.34;
/** Letters that make one sound together, longest first. */
const TOGETHER: [string, SoundShape][] = [
  ["igh", "ah"], ["ngh", "ss"], ["oo", "oo"], ["ou", "oh"], ["ow", "oh"], ["ee", "ee"], ["ea", "ee"], ["ay", "ee"], ["ai", "ee"],
  ["th", "ll"], ["sh", "oo"], ["ch", "oo"], ["ph", "ff"], ["qu", "oo"], ["ng", "ss"], ["nh", "ll"],
];
const LETTERS: Record<string, SoundShape> = {
  a: "ah", e: "ee", i: "ee", y: "ee", o: "oh", u: "oo", w: "oo",
  m: "shut", b: "shut", p: "shut", f: "ff", v: "ff",
  l: "ll", t: "ll", d: "ll", n: "ll", r: "ll",
  s: "ss", z: "ss", c: "ss", k: "ss", g: "ss", j: "ss", x: "ss", q: "ss", h: "ah",
};
const OPEN = new Set<SoundShape>(["ah", "ee", "oh", "oo"]);
/** For writing without letters we know (Chinese, Japanese, Korean) and for digits: a syllable each. */
const SYLLABLES: SoundShape[] = ["ah", "oh", "ee", "oo"];

/** A line as sounds, from how it is written: near enough for a cartoon mouth, in any language with Latin letters. */
export function spell(line: string): Beat[] {
  // Accents off (ế is e, ñ is n); one mark each, so that letters still count one for one.
  const plain = [...line].map((c) => (c === "đ" || c === "Đ" ? "d" : c.normalize("NFD")[0]!.toLowerCase())),
    beats: Beat[] = [];
  for (let i = 0; i < plain.length; ) {
    const rest = plain.slice(i, i + 3).join(""),
      pair = TOGETHER.find(([letters]) => rest.startsWith(letters)),
      c = plain[i]!;
    const beat = pair ? voiced(pair[1], pair[0].length) : one(c);
    const before = beats.at(-1);
    // A doubled letter, or two alike in a row, is one sound held.
    if (before && beat.sound && before.sound === beat.sound) {
      before.letters += beat.letters;
      before.seconds += beat.seconds * 0.4;
    } else beats.push(beat);
    i += beat.letters;
  }
  return beats;
}

const voiced = (sound: SoundShape, letters = 1): Beat => ({ sound, seconds: OPEN.has(sound) ? VOWEL : CONSONANT, letters });

function one(c: string): Beat {
  const sound = LETTERS[c];
  if (sound) return voiced(sound);
  if (/[.!?…。！？]/.test(c)) return { sound: null, seconds: STOP, letters: 1 };
  if (/[,;:、，]/.test(c)) return { sound: null, seconds: COMMA, letters: 1 };
  if (/[\p{L}\p{N}]/u.test(c)) return { ...voiced(SYLLABLES[c.codePointAt(0)! % SYLLABLES.length]!), seconds: 0.17 };
  return { sound: null, seconds: GAP, letters: 1 };
}

/** Is it a sound with voice in it, one to hear? */
export const isVowel = (sound: SoundShape | null) => sound !== null && OPEN.has(sound);
