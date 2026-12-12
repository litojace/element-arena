import { describe, expect, it } from "vitest";
import {
  BOUNTY,
  MYTHIC_SHARDS,
  MYTHIC_TRIAL_WINS,
  bountyFor,
  type Economy,
} from "../../packages/shared/src/shop";
import { shardsGained, streakNews } from "../../apps/client/src/accounts";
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
  it("lock a Mythical until its fighter has enough shards, and cost no coins", () => {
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
    ).toBe(MYTHIC_TRIAL_WINS * MYTHIC_SHARDS.trialWin);
  });

  it("say what a raid or a match collected, and nothing on a first load", () => {
    const before = economy({ shards: { voltkit: 20 } });
    expect(
      shardsGained(before, economy({ shards: { voltkit: 30, cindrake: 3 } })),
    ).toBe(
      `+10 Void Shards · Voltkit 30/${MYTHIC_SHARDS.need} · +3 Void Shards · Cindrake 3/${MYTHIC_SHARDS.need}`,
    );
    expect(
      shardsGained(
        economy({ shards: { voltkit: MYTHIC_SHARDS.need - 5 } }),
        economy({ shards: { voltkit: MYTHIC_SHARDS.need } }),
      ),
    ).toBe(
      `+5 Void Shards · Voltkit ${MYTHIC_SHARDS.need}/${MYTHIC_SHARDS.need}: Mythical ready to unlock`,
    );
    expect(shardsGained(undefined, before)).toBeNull();
    expect(shardsGained(before, before)).toBeNull();
    // Spending them on the unlock is not news.
    expect(shardsGained(before, economy({ shards: {} }))).toBeNull();
  });
});

describe("win streaks and bounties", () => {
  it("say a bounty collected, or one put on you, after a match", () => {
    const at = (now: number, bountyToday = 0) =>
      economy({ pvpStreak: { now, best: now }, bountyToday });
    expect(streakNews(at(1), at(1, 40))).toBe("Bounty claimed! +40 coins");
    expect(streakNews(at(2), at(3))).toBe(
      "3 wins in a row! Bounty on you: 30 coins",
    );
    expect(streakNews(at(1), at(2))).toBeNull();
    expect(streakNews(at(3), at(0))).toBeNull();
    expect(streakNews(undefined, at(5))).toBeNull();
  });
  it("price a streak's bounty: from 3 wins, at most 50 coins and 5 shards", () => {
    expect(bountyFor(2)).toEqual({ coins: 0, shards: 0 });
    expect(bountyFor(3)).toEqual({ coins: 30, shards: 3 });
    expect(bountyFor(9)).toEqual({
      coins: BOUNTY.coinsMax,
      shards: BOUNTY.shardsMax,
    });
  });
});
