import { afterEach, describe, expect, it } from "vitest";
import {
  BOSS_CAST,
  BOSSES_2_0,
  bossDesignInUse,
} from "../../apps/client/src/boss-redesign/in-use";
import {
  bossRedesignOf,
  useBossRedesign,
  type BossDesigns,
} from "../../apps/client/src/boss-redesign/registry";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";

const IDS = Object.keys(BOSSES_2_0) as (keyof BossDesigns)[];

describe("the raid bosses the game draws", () => {
  afterEach(() =>
    IDS.forEach((id) => useBossRedesign(id, bossDesignInUse(id) ?? null)),
  );

  it("are all seven in their 2.0 design", () => {
    expect([...IDS].sort()).toEqual([...RAID_BOSS_ORDER].sort());
    expect(Object.keys(BOSS_CAST).sort()).toEqual([...RAID_BOSS_ORDER].sort());
    for (const id of IDS) expect(bossRedesignOf(id), id).toBe(BOSSES_2_0[id]);
  });

  it("can be brought back one at a time", () => {
    for (const id of IDS) {
      useBossRedesign(id, null);
      expect(bossRedesignOf(id), id).toBeUndefined();
      for (const other of IDS.filter((o) => o !== id))
        expect(bossRedesignOf(other), other).toBe(BOSSES_2_0[other]);
      useBossRedesign(id, BOSSES_2_0[id] as never);
      expect(bossRedesignOf(id), id).toBe(BOSSES_2_0[id]);
    }
  });
});
