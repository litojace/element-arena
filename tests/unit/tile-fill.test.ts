import { describe, expect, it } from "vitest";
import { piecePicture } from "../../apps/client/src/art/scene-picture";
import { TILE_FILL, tileScale } from "../../apps/client/src/art/tile-fill";
import { COSMETIC_TIERS } from "../../packages/shared/src/cosmetic-tier";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";

// How large each looks in the Shop: tests/visual/shop-tile-ranks.spec.ts.
describe("an Entrance's or a Victory's tile", () => {
  it("is larger the higher its tier, whatever its shape, and never cut", () => {
    const tile = { width: 246, height: 118 };
    for (const thing of [
      { w: 100, h: 100 },
      { w: 20, h: 90 },
      { w: 200, h: 96 },
      { w: 240, h: 30 },
    ]) {
      const scales = COSMETIC_TIERS.map((tier) => tileScale(tier, thing, tile));
      for (const [i, scale] of scales.entries()) {
        expect(thing.w * scale).toBeLessThan(tile.width);
        expect(thing.h * scale).toBeLessThan(tile.height);
        if (i) expect(scale / scales[i - 1]).toBeGreaterThan(1.05);
      }
    }
  });
  it("never takes more room than its tier's, one of the tile's own shape", () => {
    const tile = { width: 246, height: 118 },
      dust = { w: 200, h: 96 };
    for (const tier of COSMETIC_TIERS) {
      const scale = tileScale(tier, dust, tile);
      expect(
        (dust.w * dust.h * scale ** 2) / (tile.width * tile.height),
        tier,
      ).toBeLessThanOrEqual(TILE_FILL[tier].room + 1e-9);
    }
  });
  it("has a picture of its scene to fit, whoever sells or gives it", () => {
    const pieces = [...LOOK_ITEMS, ...RAID_REWARDS, ...REWARD_ITEMS].filter(
      ({ slot }) => slot === "entrance" || slot === "victory",
    );
    expect(pieces.length).toBeGreaterThan(50);
    for (const { id } of pieces) expect(piecePicture(id)?.key, id).toBe(id);
  });
});
