import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID, PET_SKINS } from "../../packages/shared/src/pets";
import { PET_VIEWS } from "../../apps/client/src/pets/pet-art";
import {
  AURA_MAX,
  HEAD_MAX,
  mythicSprites,
  type MythicSprite,
} from "../../apps/client/src/pets/mythic-fx";

// What a Mythical pet draws round it each frame (docs/pets/mythic.md).
const mythicals = PET_SKINS.filter((s) => s.rarity === "mythical");

describe("a Mythical's aura and head sprites", () => {
  it("every Mythical has some, within the budget, in every view", () => {
    for (const skin of mythicals)
      for (const view of PET_VIEWS)
        for (const t of [0, 0.7, 1.9, 3.3]) {
          const s = mythicSprites(skin, t, { view, moving: false }, []);
          expect(s.length, `${skin.id} ${view}`).toBeLessThanOrEqual(
            AURA_MAX + HEAD_MAX,
          );
          if (!(skin.species === "shellkin" && view.startsWith("back")))
            expect(s.length, `${skin.id} ${view}`).toBeGreaterThan(0);
        }
  });

  it("no other rarity has any", () => {
    for (const skin of PET_SKINS.filter((s) => s.rarity !== "mythical"))
      expect(
        mythicSprites(skin, 1, { view: "front", moving: true }, []),
      ).toEqual([]);
  });

  it("reuses its objects frame to frame (nothing made a frame)", () => {
    const skin = PET_SKIN_BY_ID["pet-shellkin-leviathan"]!;
    const out: MythicSprite[] = [];
    mythicSprites(skin, 0.1, { view: "front", moving: false }, out);
    const first = [...out];
    mythicSprites(skin, 0.9, { view: "front", moving: false }, out);
    out.forEach((s, i) => expect(s).toBe(first[i]));
  });

  it("an orbit goes behind the pet on its far side and in front on its near", () => {
    const skin = PET_SKIN_BY_ID["pet-quillpup-cometking"]!;
    const layers = new Set<string>();
    for (let t = 0; t < 3; t += 0.1)
      for (const s of mythicSprites(
        skin,
        t,
        { view: "front", moving: false },
        [],
      ))
        if (s.kind === "comet") layers.add(s.layer);
    expect([...layers].sort()).toEqual(["back", "front"]);
  });

  it("from behind, a Shellkin's head sprites hide with its head", () => {
    const skin = PET_SKIN_BY_ID["pet-shellkin-nebula"]!;
    for (const view of ["back", "back3q"] as const)
      expect(
        mythicSprites(skin, 1, { view, moving: false }, []).filter(
          (s) => s.layer === "top",
        ),
      ).toEqual([]);
  });
});
