/**
 * The Vale's villagers (docs/story: Pillarfoot): each is a pet's body in a
 * look of the Shop's, drawn and moved by the pets' own rig.
 */
import type { Guest } from "./guest";

/** A villager who wears the look `skin` (packages/shared pets.ts). */
export const villager = (
  name: string,
  element: string,
  skin: string,
): Guest => ({
  name,
  element,
  prepare: async () => (await import("./pet-guest-rig")).preparePet(skin),
});

export const VILLAGERS = {
  acorn: villager("Acorn", "earth", "pet-sproutling-acorn"),
  cocoa: villager("Coach Cocoa", "earth", "pet-quillpup-cocoa"),
  plod: villager("Mayor Plod", "water", "pet-shellkin-gentleman"),
} satisfies Record<string, Guest>;
