/** How a face's mood stays on its mouth. On one that speaks: its corners, and
 *  how large it is; the shapes themselves are the words' (lip-shapes.ts). On
 *  one that rests: which line it is, for the everyday one is a smile. */
import { isStoryMood } from "../../../apps/client/src/art/story-faces";
import type { AnyMood } from "../../../apps/client/src/creature-design";
import type { SpokenMouth } from "./lip-sync";
import type { Mouth } from "./talking-heads";

interface MoodMouth {
  /** How far its corners are up, or down, in art units. */
  corners: number;
  /** How large it is, beside a calm one's. */
  size?: number;
}
const MOODS: Record<AnyMood, MoodMouth> = {
  normal: { corners: 0.5 },
  happy: { corners: 1.1, size: 1.08 },
  focus: { corners: 0 },
  hurt: { corners: -0.9 },
  dizzy: { corners: -0.5 },
  beaten: { corners: -1.1, size: 0.92 },
  sad: { corners: -1.1, size: 0.9 },
  worried: { corners: -0.8, size: 0.92 },
  gentle: { corners: 0.8, size: 0.94 },
  surprised: { corners: -0.2, size: 1.08 },
  ashamed: { corners: -0.7, size: 0.8 },
  listening: { corners: 0.3 },
  determined: { corners: -0.5, size: 1.04 },
};

export function inMood(
  mouth: Mouth | SpokenMouth,
  mood: AnyMood,
): Mouth | SpokenMouth {
  if (typeof mouth === "string") return mouth;
  const { corners, size = 1 } = MOODS[mood],
    { form } = mouth;
  return {
    ...mouth,
    form: {
      ...form,
      corners,
      wide: form.wide * size,
      open: form.open * size,
    },
  };
}

/** The mouth that a face which is afraid, sorry or in pain rests on, in place
 *  of its smile: a wobbly line, a straight one, or a small arch. */
const RESTS: Partial<Record<AnyMood, Mouth>> = {
  hurt: "eek",
  dizzy: "eek",
  worried: "eek",
  beaten: "flat",
  sad: "sorry",
  ashamed: "sorry",
};
export const isAfraid = (mood: AnyMood) => mood in RESTS;

/** `mouth` as it rests in `mood`. (A story face's own mouth isn't a smile when
 *  it is afraid; an everyday face's own always is.) */
export function resting(mouth: Mouth | "own", mood: AnyMood): Mouth | "own" {
  const smiles = mouth === "shut" || (mouth === "own" && !isStoryMood(mood));
  return smiles ? (RESTS[mood] ?? mouth) : mouth;
}
