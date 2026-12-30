import { describe, expect, it } from "vitest";
import { createSpireArena } from "../../apps/server/src/spire";
import {
  SPIRE_BOSS_PARTY,
  SPIRE_ZONES,
  spireBossShare,
} from "../../packages/shared/src/spire";

// A zone's boss answers the party's size on top of what its Ascendant does.
const ZONES = Object.keys(SPIRE_ZONES).map(Number);
const bossFloor = (zone: number, size: number) => {
  const a = createSpireArena(`PARTY${zone}${size}`, zone);
  for (let i = 0; i < size; i++) a.add(`p${i}`, `P${i}`, "voltkit");
  a.configureSpire({ startFloor: zone * 10, ceiling: zone * 10 });
  a.start();
  return a;
};
const bosses = (a: ReturnType<typeof bossFloor>) =>
  a.players.filter((p) => p.team !== a.heroes()[0].team);

describe("the Spire's bosses against a party", () => {
  it("has a share for every zone and size, and never touches a lone climber's boss", () => {
    for (const zone of ZONES) {
      expect(SPIRE_BOSS_PARTY[zone], `zone ${zone}`).toHaveLength(4);
      expect(spireBossShare(zone, 1)).toBe(1);
      for (const size of [2, 3, 4]) {
        // Past 4 a party's fight nears its time limit (four won in 9 to 14
        // minutes a climb, none ran out, 30 Dec 2026).
        expect(spireBossShare(zone, size)).toBeGreaterThanOrEqual(1);
        expect(spireBossShare(zone, size)).toBeLessThanOrEqual(4);
      }
    }
  });
  it("gives the boss that share of its health, both of the Storm Twins together", () => {
    for (const zone of ZONES)
      for (const size of [1, 2, 4]) {
        const table = SPIRE_BOSS_PARTY as Record<number, readonly number[]>;
        const kept = table[zone];
        const hp = (share: number) => {
          table[zone] = [1, share, share, share];
          try {
            const a = bossFloor(zone, size);
            const all = bosses(a).reduce((n, p) => n + p.hp, 0);
            expect(all, `zone ${zone}, ${size}`).toBe(a.raid.maxHp);
            return a.raid.maxHp;
          } finally {
            table[zone] = kept;
          }
        };
        const ratio = hp(1.5) / hp(1);
        expect(ratio, `zone ${zone}, ${size}`).toBeCloseTo(
          size === 1 ? 1 : 1.5,
          2,
        );
      }
  });
});
