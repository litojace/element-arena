import { afterEach, describe, expect, it } from "vitest";
import {
  PET_SKIN_BY_ID,
  PET_SPECIES_IDS,
} from "../../packages/shared/src/pets";
import { petLayers, type PetView } from "../../apps/client/src/pets/pet-art";
import { designOf, PET_CAST } from "../../apps/client/src/pet-redesign/in-use";
import { usePetDesign } from "../../apps/client/src/pet-redesign/registry";

const VIEWS: readonly PetView[] = [
  "front",
  "front3q",
  "side",
  "back3q",
  "back",
];
/** Parts a version 1 pet has in no view: a rig would not know them. */
const partsOf = (id: string, view: PetView) =>
  petLayers(PET_SKIN_BY_ID[id]!, "t", view).layers.map(([part]) => part);

describe("the pets' 2.0 drawings", () => {
  afterEach(() => {
    for (const species of PET_SPECIES_IDS)
      usePetDesign(species, designOf(species, PET_CAST[species]) ?? null);
  });

  it("the game draws version 1's until the owner has chosen", () => {
    expect(new Set(Object.values(PET_CAST))).toEqual(new Set(["classic"]));
  });

  it.each(
    PET_SPECIES_IDS.flatMap((s) =>
      (["A", "B", "B1", "B2"] as const).map((cast) => [s, cast] as const),
    ),
  )(
    "%s in %s keeps the named parts and draws every look whole",
    (species, cast) => {
      const looks = Object.values(PET_SKIN_BY_ID).filter(
        (skin) => skin.species === species,
      );
      for (const skin of looks) {
        usePetDesign(species, null);
        const known = new Set(VIEWS.flatMap((v) => partsOf(skin.id, v)));
        usePetDesign(species, designOf(species, cast)!);
        for (const view of VIEWS) {
          const { defs, layers } = petLayers(skin, "t", view);
          for (const [part, svg] of layers) {
            expect(known, `${skin.id} ${view}: ${part}`).toContain(part);
            expect(svg, `${skin.id} ${view}: ${part}`).not.toMatch(
              /NaN|undefined/,
            );
          }
          // Every gradient and clip it paints with is there.
          const all = defs + layers.map(([, svg]) => svg).join("");
          const ids = new Set(
            [...all.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]),
          );
          for (const [, id] of all.matchAll(/url\(#([^)]+)\)/g))
            expect(ids, `${skin.id} ${view}`).toContain(id);
        }
      }
    },
  );
});
