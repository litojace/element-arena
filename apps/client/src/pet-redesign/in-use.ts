import type { PetSpecies } from "../../../../packages/shared/src/pets";
import type { PetDesign } from "./registry";
import { shellkinA } from "./a/shellkin";
import { quillpupA } from "./a/quillpup";
import { sproutlingA } from "./a/sproutling";
import { shellkinB, shellkinB1, shellkinB2 } from "./b/shellkin";
import { quillpupB } from "./b/quillpup";
import { sproutlingB } from "./b/sproutling";

/**
 * A: today's pet, polished. B: bolder, one idea of its own (chosen, 30 Dec).
 * B1 and B2: B with a wider, lower Shellkin, until the owner picks one.
 */
export type PetCast = "classic" | "A" | "B" | "B1" | "B2";

/**
 * How each species is drawn: "classic" is version 1's drawing. The owner
 * chooses between A and B first (docs/pets-2-0-notes.md); until then the game
 * draws what it always did.
 */
export const PET_CAST: Readonly<Record<PetSpecies, PetCast>> = {
  sproutling: "classic",
  quillpup: "classic",
  shellkin: "classic",
};

export const PET_DESIGNS: Readonly<
  Record<Exclude<PetCast, "classic">, Record<PetSpecies, PetDesign>>
> = {
  A: { sproutling: sproutlingA, quillpup: quillpupA, shellkin: shellkinA },
  B: { sproutling: sproutlingB, quillpup: quillpupB, shellkin: shellkinB },
  B1: { sproutling: sproutlingB, quillpup: quillpupB, shellkin: shellkinB1 },
  B2: { sproutling: sproutlingB, quillpup: quillpupB, shellkin: shellkinB2 },
};

export const designOf = (
  species: PetSpecies,
  cast: PetCast,
): PetDesign | undefined =>
  cast === "classic" ? undefined : PET_DESIGNS[cast][species];
export const designInUse = (species: PetSpecies) =>
  designOf(species, PET_CAST[species]);
