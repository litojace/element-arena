import { describe, expect, it } from "vitest";
import { FIGHTER_IDS, type GameEvent } from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import { BotBrain } from "../../apps/server/src/bot";
import { battleNumber } from "../../apps/client/src/battle-numbers";

const event = (e: Partial<GameEvent>): GameEvent => ({
  id: 1,
  kind: "hit",
  x: 0,
  y: 0,
  color: 0,
  ...e,
});

describe("battle numbers", () => {
  it("draws damage, healing, banked gems and ultimate charge", () => {
    expect(battleNumber(event({ kind: "hit", value: 42 }))?.text).toBe("−42");
    expect(battleNumber(event({ kind: "hit", value: 42 }))?.kind).toBe(
      "damage",
    );
    expect(battleNumber(event({ kind: "heal", value: 30 }))?.text).toBe("+30");
    expect(battleNumber(event({ kind: "heal", value: 2.5 }))?.text).toBe(
      "+2.5",
    );
    expect(
      battleNumber(event({ kind: "burst", abilityId: "gem-bank", value: 3 }))
        ?.text,
    ).toBe("+3 GEMS BANKED");
    expect(
      battleNumber(event({ kind: "burst", abilityId: "gem-bank", value: 1 }))
        ?.text,
    ).toBe("+1 GEM BANKED");
    expect(
      battleNumber(event({ kind: "heal", abilityId: "energy-orb", value: 25 })),
    ).toEqual({ kind: "ult", text: "+25% ULT" });
  });

  it("draws nothing for a hit or heal of zero", () => {
    expect(battleNumber(event({ kind: "hit", value: 0 }))).toBeNull();
    expect(battleNumber(event({ kind: "heal", value: 0 }))).toBeNull();
    expect(battleNumber(event({ kind: "hit" }))).toBeNull();
  });

  it("never draws a number that is not damage or healing", () => {
    // What the server used to send in `value`: a blast's radius (Shell Up
    // 140, Tunnel 110, Leaf Storm 300), Pangrove's plate count, a seedling's
    // stage and a raid's ultimate charge. Each showed as a fake "−140".
    for (const e of [
      event({ kind: "burst", abilityId: "shell-up", value: 140 }),
      event({ kind: "burst", abilityId: "tunnel", value: 110 }),
      event({ kind: "burst", abilityId: "leaf-storm", value: 300 }),
      event({ kind: "burst", abilityId: "plate-break", value: 2 }),
      event({ kind: "burst", abilityId: "plate-grow", value: 1 }),
      event({ kind: "burst", abilityId: "seedling", value: 2 }),
      event({ kind: "orb", value: 10 }),
      event({ kind: "cast", value: 5 }),
      event({ kind: "impact", value: 120 }),
      event({ kind: "raid-impact", value: 90 }),
    ])
      expect(battleNumber(e)).toBeNull();
  });
});

describe("the server's event values", () => {
  it("are damage or healing only (or banked gems), for every champion", () => {
    // Every champion fights bots for a while; any event that carries a value
    // must be one the client draws as a number, so nothing else can show as
    // a fake damage number on an older app either.
    const stray: string[] = [];
    const ids = [...FIGHTER_IDS];
    for (let i = 0; i < ids.length; i++) {
      const a = new Arena(`numbers${i}`);
      a.add("A", "A", ids[i]);
      a.add("B", "B", ids[(i + 1) % ids.length]);
      a.bots.set("A", new BotBrain("A", "hard", 11 + i));
      a.bots.set("B", new BotBrain("B", "hard", 97 + i));
      a.start();
      a.acknowledgeInstructions("A");
      let last = 0;
      for (let t = 0; t < 30 * 75 && a.phase !== "finished"; t++) {
        a.tick();
        for (const e of a.events) {
          if (e.id <= last) continue;
          last = e.id;
          if (e.value === undefined || e.value === 0) continue;
          const shown =
            e.kind === "hit" ||
            e.kind === "heal" ||
            (e.kind === "burst" && e.abilityId === "gem-bank");
          if (!shown) stray.push(`${e.kind}/${e.abilityId}=${e.value}`);
        }
      }
    }
    expect([...new Set(stray)]).toEqual([]);
    // Eighteen bot matches of up to 75 s each: about 4 s alone, 5.4 s on
    // main's verify, and past the default 10 s on a busy runner (10.7 s on
    // 4 Dec, #872), so a minute, like the other bot sweeps (bot.test.ts).
  }, 60_000);

  it("Pangrove's tunnel, storm, plates and seedlings carry no value", () => {
    const a = new Arena("pangrove");
    a.add("A", "A", "pangrove");
    a.add("B", "B", "mossloth");
    a.start();
    a.acknowledgeInstructions("A");
    const [p, q] = a.players;
    Object.assign(q, { x: p.x + 60, y: p.y });
    const kit = a.kit(p).skills;
    const tunnel = kit.findIndex((s) => s.kind === "tunnel");
    const storm = kit.findIndex((s) => s.kind === "cyclone");
    expect(tunnel).toBeGreaterThanOrEqual(0);
    expect(storm).toBeGreaterThanOrEqual(0);
    p.burrow = { slot: tunnel } as never;
    p.plates = 0;
    a.unburrow(p);
    p.cyclone = { slot: storm } as never;
    a.endCyclone(p);
    const seed = a.kit(q).skills.find((s) => s.kind === "seedling");
    expect(seed).toBeTruthy();
    a.bloomSeed(
      {
        x: p.x,
        y: p.y,
        radius: 60,
        color: 0,
        owner: "B",
        ability: seed!,
        until: a.time + 5,
      } as never,
      2,
    );
    const bursts = a.events.filter((e) => e.kind === "burst");
    expect(bursts.map((e) => e.abilityId)).toEqual(
      expect.arrayContaining([
        kit[tunnel].id,
        kit[storm].id,
        seed!.id,
        "plate-grow",
      ]),
    );
    for (const e of bursts) expect(e.value).toBeUndefined();
  });
});
