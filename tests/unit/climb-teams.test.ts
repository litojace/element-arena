import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { climbTeam } from "../../scripts/balance/climb-teams";

describe("who climbs in the Spire's balance runs", () => {
  it("is every champion equally often, whatever the party's size", () => {
    for (const size of [1, 2, 3, 4]) {
      const times = new Map<string, number>();
      const climbs = (FIGHTER_IDS.length * 4) / size;
      for (let seed = 1; seed <= climbs; seed++)
        for (const c of climbTeam(FIGHTER_IDS, size, seed))
          times.set(c, (times.get(c) ?? 0) + 1);
      expect(times.size).toBe(FIGHTER_IDS.length);
      expect(new Set(times.values()), `party of ${size}`).toEqual(new Set([4]));
    }
  });
  it("never holds a champion twice in a party, and is the same for the same seed", () => {
    for (const size of [2, 3, 4])
      for (let seed = 1; seed <= 200; seed++) {
        const team = climbTeam(FIGHTER_IDS, size, seed);
        expect(new Set(team).size).toBe(size);
        expect(climbTeam(FIGHTER_IDS, size, seed)).toEqual(team);
      }
  });
});
