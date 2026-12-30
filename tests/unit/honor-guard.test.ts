import { describe, expect, it } from "vitest";
import { BATTLE_QUALITY } from "../../apps/client/src/battle-quality";
import { drawCollectionVictory } from "../../apps/client/src/skins/collection-fx";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { cornerCounter } from "./fx-recorder";

/** The corners a fight cuts for Guard of Honor with its swords up. */
function corners(plain: boolean, noBackRow: boolean) {
  const count = cornerCounter();
  drawCollectionVictory(
    count.g as unknown as Parameters<typeof drawCollectionVictory>[0],
    "spire-honor-guard-victory",
    0,
    0,
    1,
    1,
    WORLD_ART.groundY,
    plain,
    noBackRow,
  );
  return count.corners();
}

describe("Guard of Honor, level by level", () => {
  it("leaves its back pair out on Medium, and is still richer than Low", () => {
    const high = corners(false, !BATTLE_QUALITY.high.backRows),
      medium = corners(false, !BATTLE_QUALITY.medium.backRows),
      low = corners(true, !BATTLE_QUALITY.low.backRows);
    expect(medium).toBeLessThan(high * 0.85);
    expect(low).toBeLessThan(medium);
    expect(low).toBeGreaterThan(0);
  });
});
