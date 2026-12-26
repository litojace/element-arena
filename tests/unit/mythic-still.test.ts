import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID, type PetSkin } from "../../packages/shared/src/pets";
import { mythicStill } from "../../apps/client/src/pets/mythic-still";

/** Low graphics and Reduce motion: a Mythical pet keeps its aura, still. */
const SKINS = Object.values(PET_SKIN_BY_ID) as PetSkin[];
const mythical = SKINS.filter((s) => s.mythic);

describe("a Mythical pet's still moment", () => {
  it.each(mythical.map((s) => [s.id, s] as const))(
    "%s shows its ring and its own effects, none faint",
    (_id, skin) => {
      for (const view of ["front", "side"] as const) {
        const sprites = mythicStill(skin, view, []);
        const ring = sprites.filter((s) => s.kind === "sigil");
        expect(ring).toHaveLength(1);
        expect(ring[0]!.alpha).toBeGreaterThan(0.6);
        // Its tier's ring aside, what only this skin has.
        const own = sprites.filter((s) => !s.space).map((s) => s.alpha);
        expect(own.length).toBeGreaterThan(0);
        expect(Math.max(...own)).toBeGreaterThan(0.6);
      }
    },
  );
  it("is the same each time, and nothing for another pet", () => {
    const again = () => JSON.stringify(mythicStill(mythical[0]!, "front", []));
    expect(again()).toBe(again());
    for (const skin of SKINS.filter((s) => !s.mythic))
      expect(mythicStill(skin, "front", [])).toEqual([]);
  });
});
