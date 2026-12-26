import { describe, expect, it } from "vitest";
import { addPartyAward, tookPart } from "../../packages/shared/src/party-wins";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { SpireArena } from "../../apps/server/src/spire";
import {
  raidersWhoTookPart,
  savePartyWin,
} from "../../apps/server/src/party-wins";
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
const own = (a: RaidArena, id: string) => a.work.own(id, a.raid.contributions);
const hit = (a: RaidArena, id: string, amount: number) =>
  a.damage(boss(a), amount, id);

const work = (damage: number, revives = 0, pillars = 0) => ({
  damage,
  revives,
  pillars,
});

describe("took part in a win (tookPart)", () => {
  const pair = { damage: 1000, size: 2, boss: "grumblecrag" } as const;
  const four = { ...pair, size: 4 };
  it("asks a fifth of a fair share: 10% of the damage in a pair, 5% in a four", () => {
    expect(tookPart(work(100), pair)).toBe(true);
    expect(tookPart(work(99), pair)).toBe(false);
    expect(tookPart(work(50), four)).toBe(true);
    expect(tookPart(work(49), four)).toBe(false);
  });
  it("counts nobody when the party dealt nothing", () => {
    expect(tookPart(work(0), { ...pair, damage: 0 })).toBe(false);
  });
  it("takes a helper: three revives, or revives and lanterns lit together", () => {
    expect(tookPart(work(0, 3), pair)).toBe(true);
    expect(tookPart(work(0, 2), pair)).toBe(false);
    for (const boss of ["gloomshade", "emberwing", "somnara"] as const)
      expect(tookPart(work(0, 1, 2), { ...pair, boss }), boss).toBe(true);
  });
  it("leaves out chores that come to someone who stands still", () => {
    for (const boss of ["grumblecrag", "prismatail", "storm-twins"] as const)
      expect(tookPart(work(0, 0, 20), { ...pair, boss }), boss).toBe(false);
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
    expect(own(a, "p2").damage).toBe(0);
    expect(raidersWhoTookPart(a)).toEqual(["p1"]);
  });
  it("a stand-in's revives aren't the player's help; their own are", () => {
    const a = fight();
    hit(a, "p1", 100);
    a.raid.contributions!.p2.revives = 2;
    a.standIn("p2");
    a.raid.contributions!.p2.revives = 6;
    expect(own(a, "p2").revives).toBe(2);
    a.release("p2");
    expect(own(a, "p2").revives).toBe(2);
    expect(raidersWhoTookPart(a)).toEqual(["p1"]);
    a.raid.contributions!.p2.revives = 7;
    expect(raidersWhoTookPart(a)).toEqual(["p1", "p2"]);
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
    expect(own(a, "p1").damage).toBe(0);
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
    expect(own(a, "p1").damage).toBeGreaterThan(0);
    expect(raidersWhoTookPart(a)).toEqual(["p1"]);
    (a as unknown as { setupFloor(n: number): void }).setupFloor(2);
    expect(own(a, "p1").damage).toBe(0);
  });
});

describe("saving a climb's floors", () => {
  it("adds them up: the first floor's coins stay when the next says already", async () => {
    const a = fight(new SpireArena("SPARTY"));
    const answers = [
      { outcome: "paid", coins: 60, titles: ["Better Together"], items: [] },
      { outcome: "already", coins: 0, titles: [], items: ["besties-frame"] },
    ] as const;
    for (const [i, award] of answers.entries())
      await savePartyWin(
        a,
        { kind: "spire", runId: "run", floor: i + 1 },
        {
          accountOf: (id) => `account-${id}`,
          record: async (r) =>
            r.players.map(({ accountId }) => ({
              accountId,
              ...award,
              titles: [...award.titles],
              items: [...award.items],
            })),
          saved: () => {},
          failed: (_win, error) => {
            throw error;
          },
        },
      );
    expect(a.raid.partyWin!.p1).toEqual({
      outcome: "paid",
      coins: 60,
      titles: ["Better Together"],
      items: ["besties-frame"],
    });
    a.start();
    expect(a.raid.partyWin).toBeUndefined();
  });
  it("takes the better outcome whichever floor it came from", () => {
    const none = { coins: 0, titles: [], items: [] };
    expect(
      addPartyAward(
        { outcome: "friend-sat-out", ...none },
        { ...none, outcome: "paid", coins: 60 },
      ).outcome,
    ).toBe("paid");
  });
});
