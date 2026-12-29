/** How a face's mood stays on a mouth that speaks: its corners, and how large
 *  it is. The shapes themselves are the words' (lip-shapes.ts). */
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
