import { describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { legendMoments } from "../../apps/client/src/skins/legend-moments";
import { stillSkinPiece } from "../../apps/client/src/skins/still-skin-piece";
import { recorder } from "./fx-recorder";

/**
 * skins/still-skin-piece.ts: with Reduce motion the landing a Legendary skin
 * brings used not to show at all, in a fight or on the Plaza.
 */
const skins = CHAMPION_SKINS.filter(({ id }) => legendMoments(id));
const landing = (skin: string, plain = false) => {
  const under = recorder(),
    front = recorder();
  stillSkinPiece("entrance", skin)!.draw(under.g as never, front.g as never, {
    plain,
  });
  return { under, front, calls: [...under.calls, ...front.calls] };
};

describe("a Legendary's still landing", () => {
  it("covers every Legendary skin", () => {
    expect(skins.length).toBeGreaterThan(150);
    for (const { id } of CHAMPION_SKINS.filter((s) => s.rarity === "legendary"))
      expect(legendMoments(id), id).toBeDefined();
  });

  it("is seen, the same picture each time, at every graphics level", () => {
    for (const { id } of skins)
      for (const plain of [false, true]) {
        const first = landing(id, plain);
        const label = `${id}${plain ? " (Low)" : ""}`;
        expect(
          Math.max(first.under.strongest(), first.front.strongest()),
          label,
        ).toBeGreaterThan(0.25);
        expect(landing(id, plain).calls, label).toEqual(first.calls);
      }
  });

  it("lies on the floor, not up at the fighter's feet line", () => {
    for (const { id } of skins) {
      const { under, front } = landing(id);
      const low = Math.max(under.bounds().maxY, front.bounds().maxY);
      expect(low, id).toBeGreaterThan(WORLD_ART.fighterFeet - 2);
    }
  });

  it("is none for a skin that has no landing of its own", () => {
    expect(stillSkinPiece("entrance", undefined)).toBeUndefined();
    const rare = CHAMPION_SKINS.find((s) => s.rarity === "rare")!;
    expect(stillSkinPiece("entrance", rare.id)).toBeUndefined();
  });
});
