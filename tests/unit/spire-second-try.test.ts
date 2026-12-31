import { describe, expect, it } from "vitest";
import { RULES } from "../../packages/shared/src/index";
import { SPIRE_FLOORS } from "../../packages/shared/src/spire";
import {
  SPIRE_SECOND_TRY_COUNTDOWN,
  startingAgain,
  useSecondTry,
} from "../../packages/shared/src/spire-second-try";
import { createSpireArena } from "../../apps/server/src/spire";

// A climb's one second try: the first floor the party loses starts again once
// with its blessings, the next one lost ends the climb.
type Room = ReturnType<typeof createSpireArena>;
const DT = 1 / RULES.tick;

function until(a: Room, ok: () => boolean, seconds = 60) {
  for (let t = 0; t < seconds && !ok(); t += DT) a.tick(DT);
  if (!ok())
    throw new Error(
      `still ${a.phase} on floor ${a.raid.spire!.floor} after ${seconds} s`,
    );
}
/** A climb being fought on `floor`, with one card in each hand. */
function fighting(floor: number, seats = 1) {
  const a = createSpireArena("TRY", SPIRE_FLOORS[floor].zone);
  for (let i = 0; i < seats; i++) a.add(`p${i}`, `P${i}`, "voltkit");
  a.configureSpire({ startFloor: floor, ceiling: floor + 1 });
  a.start();
  for (const p of a.heroes()) {
    a.raid.spire!.blessings[p.id] = { keen: 2 };
    a.acknowledgeInstructions(p.id);
  }
  until(a, () => a.phase === "playing");
  // The Echoes (or the boss) are out.
  until(a, () => a.raid.elapsed > 2);
  return a;
}
/** Everyone goes down for good: no getting up alone, nobody left standing. */
function wipe(a: Room) {
  (a as unknown as { selfUsed: boolean }).selfUsed = true;
  for (const p of a.heroes()) {
    p.immuneUntil = 0;
    p.statuses = [];
    a.damage(p, 1e6, a.players.find((q) => q.echo || q.raidBoss)?.id ?? "");
    p.hp = 0;
  }
}

describe("the climb's second try", () => {
  it("is there from the start of a climb, unused", () => {
    expect(fighting(1).raid.spire!.secondTry).toEqual({});
  });
  it.each([
    ["a wave floor", 3, 1],
    ["the elite", 5, 1],
    ["the boss", 10, 1],
    ["a party's floor", 3, 3],
  ])("starts %s again once, blessings kept", (_, floor, seats) => {
    const a = fighting(floor, seats),
      s = a.raid.spire!;
    wipe(a);
    until(a, () => a.phase !== "playing", 1);
    expect(a.raid.result).toBeNull();
    expect(a.phase).toBe("countdown");
    expect(s.floor).toBe(floor);
    expect(s.secondTry).toEqual({ used: { floor, loss: "down" } });
    expect(startingAgain(s, a.phase)).toBe(true);
    expect(a.deadline - a.time).toBeCloseTo(SPIRE_SECOND_TRY_COUNTDOWN);
    // Everyone stands, whole, with their cards; the floor is fresh.
    for (const p of a.heroes()) {
      expect(p.hp).toBeGreaterThan(50);
      expect(s.blessings[p.id]).toEqual({ keen: 2 });
    }
    expect(a.raid.downed).toEqual({});
    expect(a.raid.elapsed).toBe(0);
    expect(a.players.filter((p) => p.echo)).toEqual([]);
    until(a, () => a.phase === "playing", 6);
    until(a, () => a.raid.elapsed > 2);
    expect(s.offers).toEqual({});
    // Down again: the climb is over.
    wipe(a);
    until(a, () => a.phase !== "playing", 1);
    expect(a.raid.result).toBe("defeat");
  });
  it("covers a floor whose time ran out", () => {
    const a = fighting(2);
    a.raid.elapsed = a.raid.spire!.limit;
    until(a, () => a.phase !== "playing", 1);
    expect(a.phase).toBe("countdown");
    expect(a.raid.spire!.secondTry).toEqual({
      used: { floor: 2, loss: "time" },
    });
  });
  it("is one for the whole climb, not one a floor", () => {
    const a = fighting(2),
      s = a.raid.spire!;
    wipe(a);
    until(a, () => a.phase === "countdown", 1);
    until(a, () => a.phase === "playing", 6);
    // Floor 2 beaten this time, then floor 3 lost.
    until(a, () => {
      for (const p of a.players) if (p.echo) p.hp = 0;
      return s.clearedAt !== undefined;
    });
    until(a, () => a.phase === "intermission", 5);
    a.pickRite("p0", s.offers.p0[0]);
    until(a, () => a.phase === "playing", 6);
    expect(s.floor).toBe(3);
    until(a, () => a.raid.elapsed > 2);
    wipe(a);
    until(a, () => a.phase !== "playing", 1);
    expect(a.raid.result).toBe("defeat");
  });
  it("does not start a cleared floor again when everyone falls after it", () => {
    const a = fighting(2),
      s = a.raid.spire!;
    until(a, () => {
      for (const p of a.players) if (p.echo) p.hp = 0;
      return s.clearedAt !== undefined;
    });
    wipe(a);
    until(a, () => a.phase !== "playing", 5);
    expect([a.phase, s.floor, s.secondTry]).toEqual(["intermission", 3, {}]);
  });
  it("comes back with the next climb", () => {
    const a = fighting(1);
    for (let i = 0; i < 2; i++) {
      wipe(a);
      until(a, () => a.phase !== "playing", 1);
      if (i === 0) until(a, () => a.phase === "playing", 6);
    }
    expect(a.phase).toBe("finished");
    a.retry();
    expect(a.raid.spire!.secondTry).toEqual({});
  });
  it("is not spent while a dropped player's room waits for them", () => {
    const a = fighting(3);
    // The server pauses the room (server.ts, detach).
    a.phase = "paused";
    for (let t = 0; t < 400; t += DT) a.tick(DT);
    expect(a.raid.spire!.secondTry).toEqual({});
    expect(a.raid.result).toBeNull();
  });
  it("says how much health the boss kept when the climb ended there", () => {
    const a = fighting(10),
      s = a.raid.spire!;
    a.boss()!.hp = a.raid.maxHp * 0.25;
    wipe(a);
    until(a, () => a.phase === "countdown", 5);
    expect(s.bossLeft).toBeUndefined();
    until(a, () => a.phase === "playing" && a.raid.elapsed > 1, 30);
    a.boss()!.hp = a.raid.maxHp * 0.25;
    wipe(a);
    until(a, () => a.phase === "finished", 5);
    expect(s.bossLeft).toBeCloseTo(0.25, 1);
    const echoes = fighting(3);
    for (let i = 0; i < 2; i++) {
      until(echoes, () => echoes.phase === "playing", 30);
      wipe(echoes);
      echoes.tick(DT);
    }
    expect(echoes.raid.result).toBe("defeat");
    expect(echoes.raid.spire!.bossLeft).toBeUndefined();
  });
  it("is not a story stage's: losing its floor ends the stage", () => {
    const a = createSpireArena("STORY", 1);
    a.add("p0", "P0", "voltkit");
    a.playOwnFloor(3, SPIRE_FLOORS[3]);
    a.start();
    a.acknowledgeInstructions("p0");
    until(a, () => a.phase === "playing" && a.raid.elapsed > 2);
    expect(a.raid.spire!.secondTry).toBeUndefined();
    wipe(a);
    until(a, () => a.phase !== "playing", 1);
    expect(a.raid.result).toBe("defeat");
  });
  it("is spent once", () => {
    const used = useSecondTry({}, 7, "down");
    expect(used).toEqual({ used: { floor: 7, loss: "down" } });
    expect(useSecondTry(used!, 8, "time")).toBeNull();
    expect(useSecondTry(undefined, 7, "down")).toBeNull();
  });
});
