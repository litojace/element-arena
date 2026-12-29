/**
 * Mouths that are held open with nothing said, seen from the side. There a
 * mouth sits right over the edge of the jaw, so it is drawn as speech is
 * (speaking-heads.ts): the jaw goes down with it. Drawn on the resting head
 * (talking-heads.ts), its tongue would hang out under the chin.
 */
import { FORMS, type MouthForm } from "./lip-shapes";
import type { Mouth } from "./talking-heads";

const HELD: Partial<Record<Mouth, MouthForm>> = {
  small: { ...FORMS.round, open: 4.2 },
  open: { ...FORMS.wide, open: 7, teeth: 0 },
  agape: FORMS.wide,
};
/** Its form where `mouth` needs the jaw to go down: from the side, open. */
export const heldFromTheSide = (mouth: Mouth, facing: string) =>
  facing === "left" || facing === "right" ? HELD[mouth] : undefined;
