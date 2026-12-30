import type { PetSpecies } from "../../../../packages/shared/src/pets";
import type { PetDesign } from "./registry";
import { quillpupNew } from "./quillpup";
import { shellkinNew } from "./shellkin";
import { sproutlingNew } from "./sproutling";

/** "classic" is version 1's drawing, "new" the one the owner chose for 2.0. */
export type PetCast = "classic" | "new";

/**
 * How the game draws each species. It keeps version 1's until every skin has
 * been fitted to the new bodies (docs/pets-2-0-notes.md).
 */
export const PET_CAST: Readonly<Record<PetSpecies, PetCast>> = {
  sproutling: "classic",
  quillpup: "classic",
  shellkin: "classic",
};

const NEW: Readonly<Record<PetSpecies, PetDesign>> = {
  sproutling: sproutlingNew,
  quillpup: quillpupNew,
  shellkin: shellkinNew,
};

export const designOf = (
  species: PetSpecies,
  cast: PetCast,
): PetDesign | undefined => (cast === "classic" ? undefined : NEW[species]);
export const designInUse = (species: PetSpecies) =>
  designOf(species, PET_CAST[species]);
