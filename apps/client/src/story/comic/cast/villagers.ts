/**
 * The Vale's villagers (docs/story: Pillarfoot): each is a pet's body in a
 * look of the Shop's, drawn and moved by the pets' own rig.
 */
import type { Guest } from "./guest";

/**
 * A villager who wears the look `skin` (packages/shared pets.ts); a dark one
 * who stands in the dark has a `rim` of light from over it, in this colour.
 */
export const villager = (
  name: string,
  element: string,
  skin: string,
  { rim }: { rim?: string } = {},
): Guest => ({
  name,
  element,
  prepare: async () => (await import("./pet-guest-rig")).preparePet(skin, rim),
});

export const VILLAGERS = {
  acorn: villager("Acorn", "earth", "pet-sproutling-acorn"),
  cocoa: villager("Coach Cocoa", "earth", "pet-quillpup-cocoa"),
  plod: villager("Mayor Plod", "water", "pet-shellkin-gentleman"),
} satisfies Record<string, Guest>;
