import { afterEach, describe, expect, it } from "vitest";
import {
  PET_SKIN_BY_ID,
  PET_SPECIES_IDS,
} from "../../packages/shared/src/pets";
import { petLayers, type PetView } from "../../apps/client/src/pets/pet-art";
import { topMoveOf } from "../../apps/client/src/pets/pet-rig";
import { designOf } from "../../apps/client/src/pet-redesign/in-use";
import { usePetDesign } from "../../apps/client/src/pet-redesign/registry";
import { drawAsTheGameDoes } from "./pet-cast";

// The skins designed whole for the 2.0 bodies (pet-redesign/looks,
// docs/pets-2-0-looks.md).
const VIEWS: PetView[] = ["front", "front3q", "side", "back3q", "back"];
const LOOKS = PET_SPECIES_IDS.flatMap((species) =>
  Object.keys(designOf(species, "new")!.looks ?? {}),
);

afterEach(drawAsTheGameDoes);

describe("a pet's 2.0 look", () => {
  it("is listed under a skin of its own species", () => {
    expect(LOOKS.length).toBeGreaterThan(0);
    for (const species of PET_SPECIES_IDS)
      for (const id of Object.keys(designOf(species, "new")!.looks ?? {}))
        expect(PET_SKIN_BY_ID[id]?.species, id).toBe(species);
  });

  it.each(LOOKS)("%s: a hat has a joint on the head to ride", (id) => {
    const skin = PET_SKIN_BY_ID[id]!;
    const design = designOf(skin.species, "new")!;
    usePetDesign(skin.species, design);
    for (const view of VIEWS)
      if (petLayers(skin, "t", view).layers.some(([name]) => name === "hat"))
        expect(design.looks![id]!.hatAt?.[view], `${id} ${view}`).toBeDefined();
  });

  it.each(LOOKS)("%s: a design from every side, not a recolor", (id) => {
    const skin = PET_SKIN_BY_ID[id]!;
    const design = designOf(skin.species, "new")!;
    // The same colors on the bare body, no look and no pieces.
    const bare = {
      ...skin,
      accessory: undefined,
      motif: undefined,
      legend: undefined,
      mythic: undefined,
    };
    for (const view of VIEWS) {
      usePetDesign(skin.species, design);
      const own = petLayers(skin, "t", view).layers;
      usePetDesign(skin.species, { ...design, looks: undefined });
      expect(own, `${id} ${view}`).not.toEqual(
        petLayers(bare, "t", view).layers,
      );
    }
  });

  it.each(LOOKS)("%s: nothing it wears is over its eyes", (id) => {
    const skin = PET_SKIN_BY_ID[id]!;
    usePetDesign(skin.species, designOf(skin.species, "new")!);
    for (const view of ["front", "front3q", "side"] as const) {
      const order = petLayers(skin, "t", view).layers.map(([name]) => name);
      const over = order.slice(order.indexOf("eyes") + 1);
      expect(over, `${id} ${view}`).not.toContain("accFront");
      expect(over, `${id} ${view}`).not.toContain("accBack");
    }
  });

  it.each(LOOKS.filter((id) => topMoveOf(PET_SKIN_BY_ID[id]!)))(
    "%s: its showpiece moves, on a joint of its own",
    (id) => {
      const skin = PET_SKIN_BY_ID[id]!;
      const design = designOf(skin.species, "new")!;
      usePetDesign(skin.species, design);
      const { pivot } = design.looks![id]!;
      for (const view of VIEWS) {
        const names = petLayers(skin, "t", view).layers.map(([name]) => name);
        expect(names, `${id} ${view}`).toContain("accTop");
        expect(pivot?.[view], `${id} ${view}`).toBeDefined();
      }
    },
  );
});
