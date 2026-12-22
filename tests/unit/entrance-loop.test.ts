import { describe, expect, it } from "vitest";
import {
  DRAWN_ENTRANCES,
  playCollectionEntrance,
} from "../../apps/client/src/skins/collection-fx";
import { entranceLoopSeconds } from "../../apps/client/src/skins/entrance-loop";
import { rigEntrance } from "../../apps/client/src/skins/rig-piece-fx";
import type { FxParticle } from "../../apps/client/src/skins/skin-fx";
import {
  REWARD_ITEMS,
  STORY_ENTRANCE,
} from "../../packages/shared/src/journey";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";

/**
 * An entrance's preview loops its burst with a short rest, never about a
 * second of empty window (LEAD review of PR B, 21 Dec 2026: Trail's End
 * left the panel empty from about 1.9 s to the 2.4 s loop).
 */
const ENTRANCES = [
  ...new Set([
    ...LOOK_ITEMS.filter((i) => i.slot === "entrance").map((i) => i.id),
    ...Object.entries(RAID_COSMETICS)
      .filter(([, v]) => v.slot === "entrance")
      .map(([id]) => id),
    ...REWARD_ITEMS.filter((i) => i.slot === "entrance").map((i) => i.id),
  ]),
];

function longestLife(id: string, bursts = 20) {
  let longest = 0;
  const measure = (p: FxParticle) => {
    longest = Math.max(longest, p.life);
  };
  for (let i = 0; i < bursts; i++)
    if (!playCollectionEntrance(measure, id, 0, 0, 1))
      rigEntrance(measure, id, 0, 0);
  return longest;
}

describe("entrance preview loop", () => {
  it("loops between 2 s and the old 2.4 s", () => {
    for (const id of ENTRANCES) {
      expect(entranceLoopSeconds(id), id).toBeLessThanOrEqual(2.4);
      expect(entranceLoopSeconds(id), id).toBeGreaterThanOrEqual(2);
    }
  });

  it("lets every particle live out its life before the next burst", () => {
    for (const id of ENTRANCES) {
      if (DRAWN_ENTRANCES[id]) continue;
      expect(entranceLoopSeconds(id), id).toBeGreaterThanOrEqual(
        Math.min(2.4, longestLife(id)),
      );
    }
  });

  it("rests Trail's End about a third of a second after its last particle", () => {
    const loop = entranceLoopSeconds(STORY_ENTRANCE.id);
    expect(loop - longestLife(STORY_ENTRANCE.id)).toBeLessThan(0.35);
    expect(loop).toBeLessThan(2.4);
  });
});
