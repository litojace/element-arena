import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import {
  petLayers,
  PET_VIEWS,
  type PetLayerName,
  type PetView,
} from "../../apps/client/src/pets/pet-art";

// Mythical pets' own parts (docs/pets/mythic.md): a ring round something
// has its far half behind and its near half in front, from every side
// (CLAUDE.md, "Layer each piece by where it really is in each view").

const layers = (id: string, view: PetView) =>
  petLayers(PET_SKIN_BY_ID[id]!, "t", view).layers;
const layer = (id: string, view: PetView, name: PetLayerName) =>
  layers(id, view)
    .filter(([n]) => n === name)
    .map(([, svg]) => svg)
    .join("");
/** The ring halves kit.ts draws: an arc over (far) or under (near) its middle. */
const FAR = / 0 0 1 /;
const NEAR = / 0 0 0 /;

describe("World Seed's halo round its canopy", () => {
  it.each(PET_VIEWS)("is behind the canopy far, in front near (%s)", (view) => {
    const id = "pet-sproutling-worldseed";
    const names = layers(id, view).map(([n]) => n);
    // Far half on the first layer, near half on the last; the canopy between.
    expect(names[0]).toBe("accBack");
    expect(names.at(-1)).toBe("accTop");
    expect(names.indexOf("top")).toBeGreaterThan(0);
    expect(layer(id, view, "accBack")).toMatch(FAR);
    expect(layer(id, view, "accBack")).not.toMatch(NEAR);
    expect(layer(id, view, "accTop")).toMatch(NEAR);
    expect(layer(id, view, "accTop")).not.toMatch(FAR);
  });
});

describe("Nebula Shell's ring round its shell", () => {
  it.each(PET_VIEWS)("is under the shell far, over it near (%s)", (view) => {
    const body = layer("pet-shellkin-nebula", view, "body");
    const shell = body.indexOf("<clipPath");
    const far = body.search(FAR),
      near = body.search(NEAR);
    expect(far, "far half").toBeGreaterThan(-1);
    expect(far, "far half before the shell").toBeLessThan(shell);
    expect(near, "near half after the shell").toBeGreaterThan(shell);
  });
});

describe("Void Howler's horns", () => {
  it("are its own, not Dragonling's, and its far horn is behind its head", () => {
    expect(
      PET_SKIN_BY_ID["pet-quillpup-voidhowler"]!.accessory,
    ).toBeUndefined();
    for (const view of ["front3q", "side"] as PetView[])
      expect(layer("pet-quillpup-voidhowler", view, "accBack"), view).toContain(
        "horn",
      );
  });
});
