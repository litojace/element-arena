// What a match's XP reached is handed over on the reward card
// (results/won-cosmetics.ts).
import { describe, expect, it } from "vitest";
import {
  wonItems,
  wonReveal,
} from "../../apps/client/src/results/won-cosmetics";

const journey = (seasonXp: number) =>
  ({
    xp: 0,
    recent: [],
    season: {
      id: "2026-11",
      xp: seasonXp,
      week: "2026-W48",
      goals: {},
      completed: [],
      tiers: 30,
      tierXp: 800,
      itemTiers: [5, 12, 20, 30],
    },
    unlocked: [],
  }) as any;

describe("Equip now on what the match reached", () => {
  const award = (before: number, after: number, gained = 250) =>
    ({
      run: gained,
      firstWin: 0,
      missions: 0,
      spark: 0,
      gained,
      xpBefore: 0,
      xpAfter: 0,
      before,
      after,
    }) as const;
  it("names a level milestone's cosmetic and a season tier's piece", () => {
    // Level 9 to 10: the Wayfarer frame; season 3,850 to 4,100: tier 5.
    const j = journey(4100);
    const items = wonItems(j, award(9, 10));
    expect(items[0]).toBe("wayfarer-frame");
    expect(items[1]).toMatch(/^season-[a-z]+-frame$/);
    expect(items).toHaveLength(2);
    // A title milestone (level 5) and a tier with no piece: nothing to wear.
    expect(wonItems(journey(900), award(4, 5))).toEqual([]);
  });
  it("hands each over on the reward card, saying where it came from", () => {
    const items = wonReveal(journey(4100), award(9, 10));
    expect(items.map((i) => i.source)).toEqual([
      "Level 10 reward",
      "Season tier 5 reward",
    ]);
    expect(items[0]).toMatchObject({
      id: "wayfarer-frame",
      slot: "frame",
      name: "Wayfarer frame",
    });
    expect(items[1].slot).toBe("frame");
    expect(items.every((i) => i.color)).toBe(true);
  });
});
