import { describe, expect, it } from "vitest";
import {
  PET_CLASSIC_SKINS,
  PET_SKINS,
  type PetSkin,
} from "../../packages/shared/src/pets";
import { petLayers, type PetView } from "../../apps/client/src/pets/pet-art";
import { asVersion1Draws } from "./pet-cast";

// From behind, a Quillpup's quills are its back: nothing of its head (its
// ears, what it wears on its head, Void Howler's horns) is drawn over them;
// only what rises past them shows (owner, 14 Dec: "góc sau lưng cánh phải
// che những gì cần che"; CLAUDE.md, "Layer each piece by where it really
// is in each view").
const QUILLPUPS: PetSkin[] = [
  PET_CLASSIC_SKINS.quillpup,
  ...PET_SKINS.filter((s) => s.species === "quillpup"),
];
const BACK: PetView[] = ["back", "back3q"];

describe("a Quillpup from behind", () => {
  it.each(BACK)("draws its ears and headwear under its quills (%s)", (view) => {
    for (const skin of QUILLPUPS) {
      const names = petLayers(skin, "t", view).layers.map(([n]) => n);
      const quills = names.indexOf("quills");
      expect(quills, skin.id).toBeGreaterThan(-1);
      for (const part of ["earL", "earR", "accFront"] as const) {
        const at = names.indexOf(part);
        if (at >= 0) expect(at, `${skin.id} ${part}`).toBeLessThan(quills);
      }
    }
  });

  it.each(BACK)("draws Void Howler's horns under its quills (%s)", (view) => {
    asVersion1Draws();
    const skin = PET_SKINS.find((s) => s.id === "pet-quillpup-voidhowler")!;
    const layers = petLayers(skin, "t", view).layers;
    const quills = layers.findIndex(([n]) => n === "quills");
    const horns = layers.findIndex(([, svg]) => svg.includes("-horn"));
    expect(horns).toBeGreaterThan(-1);
    expect(horns).toBeLessThan(quills);
  });
});
