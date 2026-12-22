/**
 * The Vale's villagers (docs/story: Pillarfoot): each is a pet's body in a
 * look of the Shop's, drawn and moved by the pets' own rig.
 */
import type { PetColors } from "../../../../../../packages/shared/src/pets";
import type { Carried } from "./carried";
import type { Guest } from "./guest";

/**
 * A villager who wears the look `skin` (packages/shared pets.ts), with what
 * it carries, if anything (carried.ts), and the `colors` of its look that
 * are otherwise just now (its lantern is out). A dark one who stands in the
 * dark has a `rim` of light from over it, in this color.
 */
export const villager = (
  name: Guest["name"],
  element: string,
  skin: string,
  carries: readonly Carried[] = [],
  colors?: Partial<PetColors>,
  rim?: string,
): Guest => ({
  name,
  element,
  pictures: carries.map(({ picture }) => picture),
  prepare: async () =>
    (await import("./pet-guest-rig")).preparePet(skin, carries, colors, rim),
});

export const VILLAGERS = {
  acorn: villager("Acorn", "earth", "pet-sproutling-acorn"),
  cocoa: villager("Coach Cocoa", "earth", "pet-quillpup-cocoa"),
  plod: villager("Mayor Plod", "water", "pet-shellkin-gentleman"),
} satisfies Record<string, Guest>;
