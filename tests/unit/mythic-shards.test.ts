import { describe, expect, it } from "vitest";
import { MYTHIC_SHARDS, type Economy } from "../../packages/shared/src/shop";
import { shardsGained } from "../../apps/client/src/accounts";
import {
  purchase,
  shardLocked,
  shardsOf,
} from "../../apps/client/src/screens/fitting-room-view";

// Mythicals unlock with Void Shards, not coins (MYTHIC_SHARDS, migration
// 20261202090000): the Shop shows each fighter's shards, and a reload after
// a raid or a match says what was collected.
const economy = (over: Partial<Economy> = {}): Economy =>
  ({
    balance: 400,
    owned: [],
    picks: { day: "2026-12-02", items: [], deal: null },
    trialWins: {},
    shards: {},
    shardsToday: { raid: 0, pvp: 0 },
    awakening: {},
    looks: {},
    missions: [],
    rerolled: false,
    streak: 0,
    today: { raidClears: 0, pvpMatches: 0 },
    ...over,
  }) as Economy;
const VOLT = "voltkit-stormcrown";

describe("Void Shards in the Shop", () => {
  it("lock a Mythical until its fighter has 300, and cost no coins", () => {
    const short = economy({ shards: { voltkit: 120 } });
    expect(shardsOf(short, "voltkit")).toBe(120);
    expect(shardLocked(VOLT, short)).toBe(true);
    const p = purchase(VOLT, short)!;
    expect(p).toMatchObject({
      price: 0,
      short: 0,
      after: 400,
      locked: true,
      shards: { need: MYTHIC_SHARDS.need, have: 120 },
    });
    const ready = economy({ shards: { voltkit: MYTHIC_SHARDS.need } });
    expect(shardLocked(VOLT, ready)).toBe(false);
    expect(purchase(VOLT, ready)!.locked).toBe(false);
    // A coin item is unchanged: a price, no shards.
    expect(purchase("voltkit-midnight", ready)?.shards).toBeUndefined();
  });

  it("read old trial wins as shards when the database has none yet", () => {
    const old = economy({ shards: undefined, trialWins: { voltkit: 4 } });
    expect(shardsOf(old, "voltkit")).toBe(4 * MYTHIC_SHARDS.trialWin);
    expect(
      shardsOf(
        economy({ shards: undefined, trialWins: { voltkit: 99 } }),
        "voltkit",
      ),
    ).toBe(MYTHIC_SHARDS.need);
  });

  it("say what a raid or a match collected, and nothing on a first load", () => {
    const before = economy({ shards: { voltkit: 20 } });
    expect(
      shardsGained(before, economy({ shards: { voltkit: 30, cindrake: 3 } })),
    ).toBe(
      "+10 Void Shards · Voltkit 30/300 · +3 Void Shards · Cindrake 3/300",
    );
    expect(
      shardsGained(
        economy({ shards: { voltkit: 295 } }),
        economy({ shards: { voltkit: 300 } }),
      ),
    ).toBe("+5 Void Shards · Voltkit 300/300: Mythical ready to unlock");
    expect(shardsGained(undefined, before)).toBeNull();
    expect(shardsGained(before, before)).toBeNull();
    // Spending them on the unlock is not news.
    expect(shardsGained(before, economy({ shards: {} }))).toBeNull();
  });
});
