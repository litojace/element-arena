/**
 * Mouths that are held open with nothing said, where they are drawn as speech
 * is (speaking-heads.ts) and not on a resting head (talking-heads.ts):
 *
 * - seen from the side, where a mouth sits right over the edge of the jaw: the
 *   jaw goes down with it, or its tongue would hang out under the chin;
 * - a shout with its corners down, and every open mouth of a face that is
 *   afraid, sorry or in pain: the resting heads' open mouths have their corners
 *   up, and a shout of fear would be a cheer.
 */
import type { AnyMood } from "../../../apps/client/src/creature-design";
import { FORMS, type MouthForm } from "./lip-shapes";
import { isAfraid } from "./mood-mouths";
import type { Mouth } from "./talking-heads";

type Forms = Partial<Record<Mouth, MouthForm>>;
/** An arch over a dark, round mouth: no teeth, or it is a grin. */
const SHOUT: MouthForm = {
  ...FORMS.wide,
  ...{ wide: 1.1, open: 16, round: 0.72, teeth: 0, corners: -4 },
};
/** Whatever the mood. From the front it is less round, or so tall a mouth would
 *  go up into the nose; from the side it is smaller, or its low corner and its
 *  tongue would run into the jaw. */
const SHOUTS = {
  front: { ...SHOUT, round: 0.45, corners: -4.8 },
  side: { ...SHOUT, wide: 0.88, open: 14, corners: -2.8 },
} as const;
const FROM_THE_SIDE: Forms = {
  small: { ...FORMS.round, open: 4.2 },
  open: { ...FORMS.wide, open: 7, teeth: 0 },
  agape: FORMS.wide,
};
const AFRAID: Forms = {
  small: { ...FORMS.round, wide: 0.56, open: 4.6, corners: -0.9 },
  open: { ...SHOUT, wide: 0.86, open: 7, corners: -2.4 },
  agape: { ...SHOUT, wide: 0.92, open: 10, corners: -2.4 },
};

/** How `mouth` is drawn as speech; none for one its resting head has. */
export function heldForm(
  mouth: Mouth,
  { facing, mood }: { facing: string; mood: AnyMood },
): MouthForm | undefined {
  const side = facing === "left" || facing === "right";
  if (mouth === "shout") return SHOUTS[side ? "side" : "front"];
  return (
    (isAfraid(mood) ? AFRAID[mouth] : undefined) ??
    (side ? FROM_THE_SIDE[mouth] : undefined)
  );
}
