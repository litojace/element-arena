/**
 * The mouths of speech: which of a few simple shapes each sound of English
 * takes, and what each shape is. Only a table: when each is seen is
 * lip-sync.ts, how it is drawn is mouth-drawing.ts.
 */

/** Pressed shut; top teeth on the lip; a slit with a flat row of teeth; half
 *  open; wide open; round; a small pucker; the tongue up behind the teeth. */
export const LIP_SHAPES = [
  "closed",
  "bite",
  "teeth",
  "half",
  "wide",
  "round",
  "pucker",
  "tongue",
] as const;
export type LipShape = (typeof LIP_SHAPES)[number];

/** What a mouth is made of; any two of them have others in between. */
export interface MouthForm {
  /** Half its width, of the champion's own mouth's half. */
  wide: number;
  /** How far the jaw has dropped, in art units: 0 is a line. */
  open: number;
  /** 0 a bowl with corners, 1 a ring. */
  round: number;
  /** How much of the opening the flat top row of teeth fills. */
  teeth: number;
  /** How high the tongue is: 0 at the bottom, 1 at the teeth. */
  tongue: number;
  /** How far the lower lip is tucked under the teeth. */
  tucked: number;
  /** How far the corners are up (a smile) or down, in art units. */
  corners: number;
}
/** Each shape as it is in plain speech, on a face that feels nothing much. */
export const FORMS: Record<LipShape, MouthForm> = {
  closed: form({ wide: 0.8 }),
  bite: form({ wide: 0.84, open: 3.4, round: 0.35, teeth: 0.74, tucked: 1 }),
  teeth: form({ wide: 1.06, open: 4, round: 0.4, teeth: 0.86 }),
  half: form({ wide: 0.96, open: 5.8, round: 0.4, teeth: 0.26 }),
  wide: form({ wide: 1.04, open: 10.4, round: 0.5, teeth: 0.15 }),
  round: form({ wide: 0.74, open: 8.6, round: 1 }),
  pucker: form({ wide: 0.46, open: 5, round: 1 }),
  tongue: form({ wide: 0.9, open: 6, round: 0.45, teeth: 0.24, tongue: 1 }),
};
function form(it: Partial<MouthForm>): MouthForm {
  return {
    ...{ wide: 0.6, open: 0, round: 0, teeth: 0, tongue: 0, tucked: 0 },
    corners: 0,
    ...it,
  };
}

/** `k` of the way from one mouth to another. */
export function between(a: MouthForm, b: MouthForm, k: number): MouthForm {
  const mixed = { ...b };
  for (const part of Object.keys(b) as (keyof MouthForm)[])
    mixed[part] = a[part] + (b[part] - a[part]) * k;
  return mixed;
}

/**
 * The shape, or the two one after the other, of each sound (CMUdict's names).
 * A vowel may have a line of its own for when it is stressed (`AH1`): the
 * "u" of "just" opens the mouth, the "a" of "a box" hardly does.
 */
const SHAPE_OF: Record<string, readonly LipShape[]> = {
  ...{ M: ["closed"], B: ["closed"], P: ["closed"] },
  ...{ F: ["bite"], V: ["bite"] },
  ...{ S: ["teeth"], Z: ["teeth"], T: ["teeth"], D: ["teeth"], N: ["teeth"] },
  ...{ K: ["teeth"], G: ["teeth"], NG: ["teeth"], Y: ["teeth"] },
  ...{ SH: ["teeth"], ZH: ["teeth"], CH: ["teeth"], JH: ["teeth"] },
  ...{ L: ["tongue"], TH: ["tongue"], DH: ["tongue"] },
  ...{ W: ["pucker"], R: ["pucker"] },
  ...{ UW: ["pucker"], UH: ["pucker"] },
  ...{ AO: ["round"], OW: ["round", "pucker"], OY: ["round", "teeth"] },
  ...{ AA: ["wide"], AE: ["wide"] },
  ...{ AY: ["wide", "teeth"], AW: ["wide", "pucker"] },
  ...{ EH: ["half"], EY: ["half", "teeth"], IH: ["half"], ER: ["half"] },
  ...{ AH: ["half"], AH1: ["wide"] },
  IY: ["teeth"],
};
/** Sounds a mouth only breathes out: it is already where the next one is. */
const UNSEEN = new Set(["HH"]);

const plain = (sound: string) => sound.replace(/\d$/, "");
/** A vowel's name ends in how it is stressed: 1 the most, 0 not at all. */
export const isVowel = (sound: string) => /\d$/.test(sound);
export const isStressed = (sound: string) => /[12]$/.test(sound);

/** The shapes of a sound, none if the mouth has none of its own for it. */
export function shapesOf(sound: string): readonly LipShape[] {
  if (UNSEEN.has(sound)) return [];
  const shapes = SHAPE_OF[sound] ?? SHAPE_OF[plain(sound)];
  if (!shapes) throw new Error(`No mouth for the sound "${sound}"`);
  return shapes;
}
