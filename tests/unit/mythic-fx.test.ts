import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID, PET_SKINS } from "../../packages/shared/src/pets";
import { PET_VIEWS, petFaceBox } from "../../apps/client/src/pets/pet-art";
import { VOID_MOON } from "../../apps/client/src/pets/mythic/void-mane";
import {
  AURA_MAX,
  fishOver,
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

  it("Ancient Leviathan's fish never swim over its face, in any view or frame", () => {
    // (LEAD's review of the signatures, 14 Dec: from frame 4 the fish hid
    // its eyes and mouth.) In front of it, a fish's box never touches its
    // face's; one passing its face goes behind.
    const skin = PET_SKIN_BY_ID["pet-shellkin-leviathan"]!;
    for (const view of PET_VIEWS) {
      const face = petFaceBox(skin.species, view);
      if (!face) continue;
      for (let t = 0; t < 10; t += 0.05)
        for (const moving of [false, true])
          for (const f of mythicSprites(skin, t, { view, moving }, []))
            if (f.kind === "fish" && f.layer !== "back")
              expect(
                fishOver(face, f.x, f.y, f.r),
                `${view} t=${t.toFixed(2)} fish at ${f.x.toFixed(1)},${f.y.toFixed(1)}`,
              ).toBe(false);
    }
  });

  it("Void Howler's moonlight runs on its moon's rim, never a disc in the sky", () => {
    // The moon is a crescent (mythic/void-mane.ts): a shade sliding over it
    // showed as a dark disc beside it. Its light keeps to the lit rim.
    const skin = PET_SKIN_BY_ID["pet-quillpup-voidhowler"]!;
    for (const view of PET_VIEWS) {
      const [cx, cy] = VOID_MOON[view];
      let seen = 0;
      for (let t = 0; t < 6; t += 0.13) {
        const s = mythicSprites(skin, t, { view, moving: false }, []);
        for (const g of s.filter((g) => g.kind === "glint")) {
          seen++;
          expect(Math.hypot(g.x - (cx + 2), g.y - cy), view).toBeCloseTo(8, 5);
          expect(g.x, view).toBeLessThanOrEqual(cx + 2 + 1e-9);
        }
      }
      expect(seen, view).toBeGreaterThan(10);
    }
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
