import { describe, expect, it } from "vitest";
import { tookPart } from "../../packages/shared/src/party-wins";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { SpireArena } from "../../apps/server/src/spire";
import { raidersWhoTookPart } from "../../apps/server/src/party-wins";
import type { RaidArena } from "../../apps/server/src/raid";

/** Two raiders in a live fight: the countdown is over and the boss is out. */
const fight = (a: RaidArena = createRaidArena("RPARTY", "grumblecrag")) => {
  a.add("p1", "One", "voltkit");
  a.add("p2", "Two", "tidefin");
  a.start();
  a.phase = "playing";
  return a;
};
const boss = (a: RaidArena) => a.players.find((p) => p.raidBoss)!;
const hit = (a: RaidArena, id: string, amount: number) =>
  a.damage(boss(a), amount, id);

describe("took part in a win (tookPart)", () => {
  it("asks a fifth of a fair share: 10% of the damage in a pair, 5% in a four", () => {
    expect(tookPart({ own: 100, party: 1000, partySize: 2 })).toBe(true);
    expect(tookPart({ own: 99, party: 1000, partySize: 2 })).toBe(false);
    expect(tookPart({ own: 50, party: 1000, partySize: 4 })).toBe(true);
    expect(tookPart({ own: 49, party: 1000, partySize: 4 })).toBe(false);
  });
  it("counts nobody when the party dealt nothing", () => {
    expect(tookPart({ own: 0, party: 0, partySize: 2 })).toBe(false);
  });
});

describe("who took part in a raid", () => {
  it("both raiders who hit the boss count; one who stood idle doesn't", () => {
    const a = fight();
    hit(a, "p1", 60);
    hit(a, "p2", 40);
    expect(raidersWhoTookPart(a)).toEqual(["p1", "p2"]);
    const idle = fight();
    hit(idle, "p1", 100);
    expect(raidersWhoTookPart(idle)).toEqual(["p1"]);
  });
  it("a stand-in's damage is never the player's own, though the score keeps it", () => {
    const a = fight();
    a.standIn("p2");
    hit(a, "p1", 60);
    hit(a, "p2", 60);
    a.release("p2");
    expect(a.raid.contributions!.p2.damage).toBeCloseTo(
      a.raid.contributions!.p1.damage,
    );
    expect(a.ownDamage("p2")).toBe(0);
    expect(raidersWhoTookPart(a)).toEqual(["p1"]);
  });
  it("a raider away at the end, played by a stand-in or gone, doesn't count", () => {
    const a = fight();
    hit(a, "p1", 60);
    hit(a, "p2", 60);
    a.standIn("p2");
    expect(raidersWhoTookPart(a)).toEqual(["p1"]);
    a.release("p2");
    a.players.find((p) => p.id === "p2")!.connected = false;
    expect(raidersWhoTookPart(a)).toEqual(["p1"]);
  });
  it("a new raid counts from nothing", () => {
    const a = fight();
    hit(a, "p1", 60);
    a.start();
    expect(a.ownDamage("p1")).toBe(0);
    expect(raidersWhoTookPart(a)).toEqual([]);
  });
});

describe("who took part in a Spire floor", () => {
  it("counts damage to the floor's Echoes, and each floor on its own", () => {
    const a = fight(new SpireArena("SPARTY"));
    for (let i = 0; i < 30 * 20 && !a.players.some((p) => p.echo); i++)
      a.tick(1 / 30);
    const echo = a.players.find((p) => p.echo)!;
    expect(echo).toBeDefined();
    a.damage(echo, 5, "p1");
    expect(a.ownDamage("p1")).toBeGreaterThan(0);
    expect(raidersWhoTookPart(a)).toEqual(["p1"]);
    (a as unknown as { setupFloor(n: number): void }).setupFloor(2);
    expect(a.ownDamage("p1")).toBe(0);
  });
});
