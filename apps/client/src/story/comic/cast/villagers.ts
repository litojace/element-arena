/**
 * The Vale's villagers (docs/story: Pillarfoot): each is a pet's body in a
 * look of the Shop's, drawn and moved by the pets' own rig.
 */
import type { PetColors } from "../../../../../../packages/shared/src/pets";
import type { Carried } from "./carried";
import type { Guest } from "./guest";
import { petFace } from "./pet-face";

/**
 * A villager who wears the look `skin` (packages/shared pets.ts), with what
 * it carries, if anything (carried.ts), and the `colors` of its look that
 * are otherwise just now (its lantern is out).
 */
export const villager = (
  name: Guest["name"],
  element: string,
  skin: string,
  carries: readonly Carried[] = [],
  colors?: Partial<PetColors>,
): Guest => ({
  name,
  element,
  face: petFace(skin),
  pictures: carries.map(({ picture }) => picture),
  prepare: async () =>
    (await import("./pet-guest-rig")).preparePet(skin, carries, colors),
});

export const VILLAGERS = {
  acorn: villager("Acorn", "earth", "pet-sproutling-acorn"),
  cocoa: villager("Coach Cocoa", "earth", "pet-quillpup-cocoa"),
  prickle: villager("Sir Prickle", "earth", "pet-quillpup-knight", [
    {
      // Upright at its side, taller than it is.
      picture: "prickle-spear",
      on: "armR",
      at: {
        front: { x: 63, y: 8, w: 13 },
        side: { x: 60, y: 8, w: 13 },
        back: { x: 13, y: 8, w: 13 },
      },
    },
  ]),
  plod: villager("Mayor Plod", "water", "pet-shellkin-gentleman"),
} satisfies Record<string, Guest>;
