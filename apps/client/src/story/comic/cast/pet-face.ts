/** Pets whose face isn't at their top (cast/guest.ts, `face`). */
import type { Guest } from "./guest";

/** A shellkin looks out low from under its shell, or in front of it. */
const SHELLKIN: Guest["face"] = {
  front: { left: 0.25, right: 0.75, top: 0.48, bottom: 0.88 },
  side: { left: 0, right: 0.28, top: 0.1, bottom: 0.65 },
};

/** The face of a pet in the look `skin` (packages/shared pets.ts). */
export const petFace = (skin: string) =>
  skin.startsWith("pet-shellkin") ? SHELLKIN : undefined;
