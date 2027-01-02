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
 * are otherwise just now (its lantern is out). `rim`: the color its edge
 * is lit in, for one nearly as dark as what is behind it.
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
  face: petFace(skin),
  pictures: carries.map(({ picture }) => picture),
  carries,
  prepare: async (seen, rest, sharp) =>
    (await import("./pet-guest-rig")).preparePet(skin, {
      carries,
      colors,
      seen,
      rest,
      sharp,
      rim,
    }),
});

export const VILLAGERS = {
  acorn: villager("Acorn", "earth", "pet-sproutling-acorn"),
  cocoa: villager("Coach Cocoa", "earth", "pet-quillpup-cocoa"),
  prickle: villager("Sir Prickle", "earth", "pet-quillpup-knight", [
    {
      // Upright at its side, taller than it is, its foot on the ground its
      // own feet are on (y 92 in the pets' art).
      picture: "prickle-spear",
      on: "armR",
      at: {
        front: { x: 63.5, y: 8, w: 12.1 },
        side: { x: 60.5, y: 8, w: 12.1 },
        back: { x: 13.5, y: 8, w: 12.1 },
      },
    },
  ]),
  plod: villager("Mayor Plod", "water", "pet-shellkin-gentleman"),
} satisfies Record<string, Guest>;
