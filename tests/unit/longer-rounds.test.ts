import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  DUEL_TUNING,
  maxHealth,
  modeFactor,
  pvpHealth,
  PVP_HEALTH,
  RULES,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import { RaidArena } from "../../apps/server/src/raid";

const tick = (a: Arena, seconds: number) => {
  for (let i = 0; i < Math.round(seconds * RULES.tick); i++) a.tick();
};
function playing(a: Arena) {
  a.start();
  for (const p of a.players) a.acknowledgeInstructions(p.id);
  tick(a, RULES.countdown + 0.1);
  expect(a.phase).toBe("playing");
  return a;
}

describe("longer rounds against people", () => {
  it("gives every champion more health in a duel, 2v2 and free-for-all, not in a raid", () => {
    expect(PVP_HEALTH).toBeGreaterThan(1);
    for (const mode of ["duel", "teams", "ffa"] as const)
      expect(pvpHealth(mode)).toBe(PVP_HEALTH);
    expect(pvpHealth("raid")).toBe(1);
    expect(pvpHealth(undefined)).toBe(1);
    for (const id of ["voltkit", "terradon", "mystowl"] as const) {
      expect(maxHealth(id, "duel")).toBe(
        Math.round(CHARACTERS[id].health * (DUEL_TUNING[id] ?? 1) * PVP_HEALTH),
      );
      expect(maxHealth(id, "raid")).toBe(CHARACTERS[id].health);
    }
    const duel = new Arena("HP");
    duel.add("a", "A", "voltkit");
    expect(duel.players[0].hp).toBe(maxHealth("voltkit", "duel"));
    const raid = new RaidArena("HPRAID");
    raid.add("p0", "Host", "voltkit");
    expect(raid.players.find((p) => p.id === "p0")!.hp).toBe(
      CHARACTERS.voltkit.health,
    );
  });

  it("charges an ultimate by the share of health dealt, so ultimates don't come sooner", () => {
    const a = new Arena("ULT");
    a.add("one", "One", "voltkit");
    a.add("two", "Two", "terradon");
    playing(a);
    const [one, two] = a.players;
    one.ult = 0;
    two.ult = 0;
    const before = two.hp;
    a.damage(two, 20, "one", CHARACTERS.voltkit.basic);
    const dealt = before - two.hp;
    expect(dealt).toBeGreaterThan(0);
    expect(one.ult).toBeCloseTo(
      (dealt * RULES.ultPerDamageDealt) / PVP_HEALTH,
      6,
    );
    expect(two.ult).toBeCloseTo(
      (dealt * RULES.ultPerDamageTaken) / PVP_HEALTH,
      6,
    );
  });

  it("brings a duel's first orb at orbFirstPvp, sooner than a raid's", () => {
    expect(RULES.orbFirstPvp).toBeLessThan(RULES.orbFirst);
    const a = new Arena("ORBPVP");
    a.add("one", "One", "voltkit");
    a.add("two", "Two", "terradon");
    playing(a);
    tick(a, RULES.orbFirstPvp - 0.5);
    expect(a.orbs).toHaveLength(0);
    tick(a, 0.6);
    expect(a.orbs).toHaveLength(1);
  });

  it("tunes a few champions for duels only, never for a raid", () => {
    expect(Object.keys(DUEL_TUNING).length).toBeGreaterThan(0);
    for (const [id, f] of Object.entries(DUEL_TUNING)) {
      expect(f).toBeGreaterThan(0.9);
      expect(f).toBeLessThan(1.1);
      expect(modeFactor(id as never, "duel")).toBe(f);
      expect(modeFactor(id as never, "raid")).toBe(1);
      expect(maxHealth(id as never, "raid")).toBe(
        CHARACTERS[id as keyof typeof CHARACTERS].health,
      );
    }
  });
});
