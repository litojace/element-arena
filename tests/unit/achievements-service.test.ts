import express from "express";
import { expect, it, vi } from "vitest";
import type { AccountProvider } from "../../apps/server/src/accounts";
import { createAchievements } from "../../apps/server/src/achievements/service";
import type { AchievementStore } from "../../apps/server/src/achievements/store";
import type { ActivityReceipt } from "../../packages/shared/src/shop";

const MATCH: ActivityReceipt = {
  id: "match:1",
  kind: "match",
  day: "2027-01-02",
  players: [
    {
      accountId: "a",
      character: "voltkit",
      won: true,
      vsPeople: true,
      botLevel: null,
      mode: "duel",
      knockedOut: false,
      skillUses: 4,
      ults: 2,
      activeSeconds: 120,
    },
  ],
};
/** The service over a store of which a test gives only what it needs. */
function serviceOn(store: Partial<AchievementStore> | null) {
  const log = vi.fn();
  const service = createAchievements(
    express(),
    {} as AccountProvider,
    store as AchievementStore | null,
    { onPlayerChanged: vi.fn(), log },
  );
  return { service, log };
}

it("counts a fight that ended, and a perfect catch", () => {
  const count = vi.fn(async () => {});
  const { service } = serviceOn({ count });
  service.fought(MATCH);
  service.caught("a", { kind: "fish", receipt: "r1", perfect: true });
  service.caught("a", { kind: "fish", receipt: "r2" });
  expect(count.mock.calls).toMatchObject([
    [{ id: "match:1", players: [{ accountId: "a", add: { ultimates: 2 } }] }],
    [{ id: "catch:r1" }],
  ]);
});
it("a count or a waiting number that fails is logged, and breaks nothing", async () => {
  const fails = async () => {
    throw new Error("database away");
  };
  const { service, log } = serviceOn({ count: fails, standing: fails });
  expect(() => service.fought(MATCH)).not.toThrow();
  expect(await service.waiting("a")).toBeUndefined();
  // The match is named, the player never.
  expect(log.mock.calls).toEqual(
    expect.arrayContaining([
      ["arena-deeds-uncounted", { receipt: "match:1", error: "database away" }],
      ["arena-achievements-uncounted", { error: "database away" }],
    ]),
  );
});
it("without a store it counts nothing and tells no number", async () => {
  const { service, log } = serviceOn(null);
  service.fought(MATCH);
  expect(await service.waiting("a")).toBeUndefined();
  expect(log).not.toHaveBeenCalled();
});
