import { describe, expect, it } from "vitest";
import { petLayers } from "../../apps/client/src/pets/pet-art";
import { mix } from "../../apps/client/src/pets/pet-colour";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { allAsVersion1Draws } from "./pet-cast";

/**
 * Shellkin's belly plate (pets/pet-bodies.ts). Head-on, a tortoise shows
 * chin, neck and feet: the plate used to peek out under its neck as a pale
 * crescent, a white collar on the dark skins (owner, 16 Dec: "Phần cổ con
 * rùa có cái gì màu trắng vậy bỏ dc ko"). From the side it stays, shaded
 * toward the body so it reads as the shell's underside.
 */
const shellkins = Object.values(PET_SKIN_BY_ID).filter(
  (s) => s.species === "shellkin",
);
const svg = (id: string, view: "front" | "side") => {
  const { defs, layers } = petLayers(PET_SKIN_BY_ID[id], "t", view);
  return { defs, body: layers.map((l: any) => l.svg ?? l[1] ?? "").join("") };
};

describe("Shellkin's belly plate", () => {
  allAsVersion1Draws();
  it("covers every Shellkin skin", () => {
    expect(shellkins.length).toBeGreaterThan(20);
  });
  it.each(shellkins.map((s) => s.id))(
    "%s: no plate under the chin from the front; shaded from the side",
    (id) => {
      expect(svg(id, "front").body).not.toContain("plastron)");
      const side = svg(id, "side");
      expect(side.body).toContain("plastron)");
      const c = PET_SKIN_BY_ID[id].colors;
      expect(side.defs).toContain(mix(c.belly, c.body, 0.55));
    },
  );
});
