/** Which drawing of the pets a test looks at: the game's, or version 1's. */
import { afterEach, beforeEach, onTestFinished } from "vitest";
import { PET_SPECIES_IDS } from "../../packages/shared/src/pets";
import { designOf, PET_CAST } from "../../apps/client/src/pet-redesign/in-use";
import { usePetDesign } from "../../apps/client/src/pet-redesign/registry";

/** Every species as the game draws it (pet-redesign/in-use.ts). */
export function drawAsTheGameDoes() {
  for (const species of PET_SPECIES_IDS)
    usePetDesign(species, designOf(species, PET_CAST[species]) ?? null);
}
const drawVersion1 = () => {
  for (const species of PET_SPECIES_IDS) usePetDesign(species, null);
};
/**
 * This test is about a piece as version 1 draws it (pets/pet-art.ts,
 * pet-bodies.ts). The 2.0 looks draw their own: tests/unit/pet-looks.test.ts
 * and the pet-look-*.spec.ts pictures hold those.
 */
export function asVersion1Draws() {
  drawVersion1();
  onTestFinished(drawAsTheGameDoes);
}
/** The same, for every test of the `describe` it is called in. */
export function allAsVersion1Draws() {
  beforeEach(drawVersion1);
  afterEach(drawAsTheGameDoes);
}
