import { describe, expect, it } from "vitest";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { RAID_BOSSES, type RaidBossId } from "../../packages/shared/src/raid";

/** The health each raider has to bring down, for a party of this size. */
const perRaider = (boss: RaidBossId, size: number) => {
  const a = createRaidArena("RHEALTH", boss);
  for (let i = 0; i < size; i++) a.add(`p${i}`, `P${i}`, FIGHTER_IDS[i]);
  a.start();
  // A Gilded boss (one in twenty) has more: compare the ordinary ones.
  if (a.raid.gilded) {
    a.raid.gilded = false;
    a.raid.maxHp = (a as unknown as { bossMaxHp(): number }).bossMaxHp();
  }
  return a.raid.maxHp / size;
};

describe("raid boss health in a party", () => {
  // Playing together is never the harder deal (docs/party-wins.md, "Boss health"): Inkpurr
  // and Snoozaku asked each raider of a party for 13 to 15% more.
  it.each(Object.keys(RAID_BOSSES) as RaidBossId[])(
    "%s asks no more of each raider in a party than of a solo raider",
    (boss) => {
      const solo = perRaider(boss, 1);
      for (const size of [2, 3, 4])
        expect(perRaider(boss, size), `${size} raiders`).toBeLessThanOrEqual(
          solo,
        );
    },
  );
});
