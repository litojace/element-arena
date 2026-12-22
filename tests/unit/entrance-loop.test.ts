import { describe, expect, it } from "vitest";
import {
  DRAWN_ENTRANCES,
  playCollectionEntrance,
} from "../../apps/client/src/skins/collection-fx";
import { entranceLoopSeconds } from "../../apps/client/src/skins/entrance-loop";
import { rigEntrance } from "../../apps/client/src/skins/rig-piece-fx";
import type { FxParticle } from "../../apps/client/src/skins/skin-fx";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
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
  it("is never so short that it reads as busy", () => {
    for (const id of ENTRANCES)
      expect(entranceLoopSeconds(id), id).toBeGreaterThanOrEqual(2);
  });

  it("lets every particle live out its life before the next burst", () => {
    for (const id of ENTRANCES) {
      if (DRAWN_ENTRANCES[id]) continue;
      expect(entranceLoopSeconds(id), id).toBeLessThanOrEqual(2.4);
      expect(entranceLoopSeconds(id), id).toBeGreaterThanOrEqual(
        Math.min(2.4, longestLife(id)),
      );
    }
  });

  it("plays a drawn entrance to its end, then rests under a third of a second", () => {
    for (const id of ENTRANCES) {
      const drawn = DRAWN_ENTRANCES[id];
      if (!drawn) continue;
      const loop = entranceLoopSeconds(id);
      expect(loop, id).toBeGreaterThanOrEqual(drawn.length);
      expect(loop, id).toBeLessThanOrEqual(Math.max(2, drawn.length + 0.33));
    }
  });
});
