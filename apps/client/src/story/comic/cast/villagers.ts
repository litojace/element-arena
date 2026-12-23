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
  face: petFace(skin),
  pictures: carries.map(({ picture }) => picture),
  carries,
  prepare: async () =>
    (await import("./pet-guest-rig")).preparePet(skin, carries, colors, rim),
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
  plod: {
    ...villager("Mayor Plod", "water", "pet-shellkin-gentleman"),
    // Four feet far apart, its neck and hat ahead of them: its shadow
    // reaches all four.
    girth: 2.4,
    feetBehind: 0.135,
  },
} satisfies Record<string, Guest>;
