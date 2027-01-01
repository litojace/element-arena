/** Pets whose face isn't at their top (cast/guest.ts, `face`). */
import type { Guest } from "./guest";

/** A shellkin looks out low from under its shell, or in front of it. */
const SHELLKIN: Guest["face"] = {
  front: { left: 0.25, right: 0.75, top: 0.4, bottom: 0.9 },
  side: { left: 0, right: 0.33, top: 0.18, bottom: 0.71 },
};

/** The face of a pet in the look `skin` (packages/shared pets.ts). */
export const petFace = (skin: string) =>
  skin.startsWith("pet-shellkin") ? SHELLKIN : undefined;
