// The pets in another of their 2.0 drawings (pet-redesign/in-use.ts), when the
// page is asked for it: `__petCast` set before it loads, as
// scripts/pets/places.spec.ts does for PETS_CAST, or when the whole harness
// is (VISUAL_PET_CAST, vite.config.ts). Without either, a page shows the ones
// the game does.
import { PET_SPECIES_IDS } from "../../../packages/shared/src/pets";
import {
  designOf,
  type PetCast,
} from "../../../apps/client/src/pet-redesign/in-use";
import { usePetDesign } from "../../../apps/client/src/pet-redesign/registry";

const cast =
  (window as { __petCast?: PetCast }).__petCast ||
  (import.meta.env.VITE_VISUAL_PET_CAST as PetCast | "");
if (cast)
  for (const species of PET_SPECIES_IDS)
    usePetDesign(species, designOf(species, cast) ?? null);
