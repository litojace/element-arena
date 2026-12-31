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

/** Shellkin's Rares with a hat or a mask (the others go round its neck). */
const WORN_ON_HEAD: ReadonlySet<string> = new Set([
  "pet-shellkin-sailor",
  "pet-shellkin-gentleman",
  "pet-shellkin-diver",
]);

/** Skins designed whole have their own checks (pet-looks.test.ts); these are the drafts still worn as pieces. */
const drafts = Object.values(PET_SKIN_BY_ID).filter(
  (skin) => !designOf(skin.species, "new")!.looks?.[skin.id],
);

describe("the pets' 2.0 drawings", () => {
  afterEach(() => {
    for (const species of PET_SPECIES_IDS)
      usePetDesign(species, designOf(species, PET_CAST[species]) ?? null);
  });

  it("the game draws version 1's until every skin is fitted", () => {
    expect(new Set(Object.values(PET_CAST))).toEqual(new Set(["classic"]));
  });

  it.each(PET_SPECIES_IDS)(
    "%s keeps the named parts and draws every look whole",
    (species) => {
      const looks = Object.values(PET_SKIN_BY_ID).filter(
        (skin) => skin.species === species,
      );
      for (const skin of looks) {
        usePetDesign(species, null);
        // (What it wears has its bones behind, in front and on the head in
        // every rig of its own.)
        const known = new Set([
          ...VIEWS.flatMap((v) => partsOf(skin.id, v)),
          ...(["accBack", "accFront", "hat"] as const),
        ]);
        usePetDesign(species, designOf(species, "new")!);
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

  const worn = drafts.filter(
    (skin) =>
      skin.rarity === "rare" &&
      designOf(skin.species, "new")!.worn?.[skin.accessory!],
  );
  it("every Rare wears a piece drawn for its new body", () => {
    expect(worn.map((s) => s.id)).toEqual(
      drafts.filter((s) => s.rarity === "rare").map((s) => s.id),
    );
  });

  it.each(worn.map((s) => s.id))("%s: worn where it really is", (id) => {
    const { species } = PET_SKIN_BY_ID[id]!;
    usePetDesign(species, designOf(species, "new")!);
    for (const view of ["front", "front3q", "side"] as const) {
      const order = partsOf(id, view);
      const at = (part: string) => order.indexOf(part as (typeof order)[0]);
      // Round a Shellkin's neck, in profile, it goes in under the shell.
      const on = at("neck") >= 0 && !WORN_ON_HEAD.has(id) ? "neck" : "body";
      expect(at("accFront"), `${id} ${view}`).toBeGreaterThan(at(on));
      if (on === "neck")
        expect(at("accFront"), `${id} ${view}`).toBeLessThan(at("body"));
    }
    // From behind, a Quillpup's quills are its back and a Shellkin's shell is.
    const cover = { quillpup: "quills", shellkin: "body", sproutling: null };
    for (const view of ["back", "back3q"] as const) {
      const order = partsOf(id, view);
      if (cover[species])
        expect(order, `${id} ${view}`).not.toContain("accFront");
      else expect(order, `${id} ${view}`).toContain("accFront");
    }
  });

  const epics = drafts.filter((skin) => skin.rarity === "epic");
  /** Kits of their own files, moved to the new bodies by the design. */
  const KITS: ReadonlySet<string> = new Set(["climbing-kit", "twig-fork"]);
  it.each(epics.map((s) => s.id))(
    "%s: its own piece, seen from every side",
    (id) => {
      const skin = PET_SKIN_BY_ID[id]!;
      const design = designOf(skin.species, "new")!;
      if (!KITS.has(skin.accessory!))
        expect(design.worn?.[skin.accessory!], id).toBeDefined();
      usePetDesign(skin.species, design);
      const plain = { ...skin, accessory: undefined };
      for (const view of VIEWS)
        expect(petLayers(skin, "t", view).layers, `${id} ${view}`).not.toEqual(
          petLayers(plain, "t", view).layers,
        );
    },
  );

  const legends = drafts.filter((skin) => skin.legend);
  it.each(legends.map((s) => s.id))(
    "%s: more than a new crown, from the front and from behind",
    (id) => {
      const skin = PET_SKIN_BY_ID[id]!;
      const design = designOf(skin.species, "new")!;
      const bare = { ...design, worn: undefined, refits: undefined };
      for (const view of VIEWS) {
        usePetDesign(skin.species, design);
        const own = petLayers(skin, "t", view).layers;
        usePetDesign(skin.species, bare);
        expect(own, `${id} ${view}`).not.toEqual(
          petLayers(skin, "t", view).layers,
        );
      }
    },
  );

  it.each([
    ["pet-quillpup-super", "tail"],
    ["pet-quillpup-paladin", "tail"],
    ["pet-sproutling-grove", "body"],
    ["pet-sproutling-honeybee", "body"],
  ])("%s: what grows from its back covers it from behind", (id, under) => {
    const { species } = PET_SKIN_BY_ID[id]!;
    usePetDesign(species, designOf(species, "new")!);
    for (const view of ["back", "back3q"] as const) {
      const order: string[] = partsOf(id, view);
      expect(order.indexOf("accBack")).toBeGreaterThan(order.indexOf(under));
    }
    expect(partsOf(id, "front")[0]).toBe("accBack");
  });
});
