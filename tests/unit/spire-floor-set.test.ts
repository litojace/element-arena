import { describe, expect, it } from "vitest";
import { RULES } from "../../packages/shared/src/index";
import {
  SPIRE_FLOORS,
  floorsRoster,
  spireScale,
  spireWaves,
} from "../../packages/shared/src/spire";
import {
  floorSetProblem,
  setFloors,
  setLimit,
  setWaves,
  type SpireFloorSet,
} from "../../packages/shared/src/spire-floor-set";
import type { SpireFloorRule } from "../../apps/server/src/spire-floor-rule";
import { createSpireArena } from "../../apps/server/src/spire";

// A floor set: floors from anywhere in the Spire in one short run, with a rule
// of its own, that never touches the climb's progress.
type Room = ReturnType<typeof createSpireArena>;
const DT = 1 / RULES.tick;
// Zone 1's elite in the middle, wave floors of three other zones round it.
const SET: SpireFloorSet = {
  id: "test-week",
  floors: [12, 3, 5, 34, 21],
  rule: "test-rule",
  difficulty: "normal",
};

function until(a: Room, ok: () => boolean, seconds = 60) {
  for (let t = 0; t < seconds && !ok(); t += DT) a.tick(DT);
  if (!ok())
    throw new Error(
      `still ${a.phase} on floor ${a.raid.spire!.floor} after ${seconds} s`,
    );
}
function open(set: SpireFloorSet, rule?: SpireFloorRule, zone = 1) {
  const a = createSpireArena("SET", zone);
  a.add("p0", "P0", "voltkit");
  a.playFloorSet(set, rule);
  a.start();
  a.acknowledgeInstructions("p0");
  until(a, () => a.phase === "playing" && a.players.some((p) => p.echo));
  return a;
}
/** Beat every Echo as it comes, until this floor is cleared. */
function clearFloor(a: Room) {
  const s = a.raid.spire!;
  until(a, () => {
    for (const p of a.heroes()) p.hp = Math.max(p.hp, 400);
    for (const p of a.players) if (p.echo && p.hp > 0) p.hp = 0;
    return s.clearedAt !== undefined;
  });
}

describe("a floor set", () => {
  it("fights its floors in its own order, cards between them, to its end", () => {
    const a = open(SET),
      s = a.raid.spire!,
      fought: number[] = [];
    let cards = 0;
    for (const [i, floor] of SET.floors.entries()) {
      until(a, () => a.phase === "playing" && a.players.some((p) => p.echo));
      fought.push(s.floor);
      expect(s.kind).toBe(SPIRE_FLOORS[floor].kind);
      expect(s.limit).toBe(spireScale(floor, 1).limit);
      clearFloor(a);
      expect(s.set).toMatchObject({ id: SET.id, cleared: i + 1 });
      if (i < SET.floors.length - 1) {
        until(a, () => a.phase === "intermission");
        expect(s.offers.p0).toHaveLength(3);
        cards++;
        a.pickRite("p0", s.offers.p0[0]);
      }
    }
    until(a, () => !!a.raid.result, 10);
    expect(fought).toEqual(SET.floors);
    expect(cards).toBe(SET.floors.length - 1);
    expect(a.raid.result).toBe("victory");
  });
  it("is no climb progress: its floors wait on a list of their own", () => {
    const a = open(SET);
    clearFloor(a);
    expect(a.spire.pending).toEqual([]);
    expect(a.raid.spire).toMatchObject({ best: 0, saves: [] });
    expect(a.spire.pendingSet).toEqual([
      expect.objectContaining({
        setId: "test-week",
        difficulty: "normal",
        place: 1,
        partySize: 1,
        floor: 12,
        players: [{ id: "p0", character: "voltkit" }],
      }),
    ]);
  });
  it("loads every champion its floors send", () => {
    expect(open(SET).raid.spire!.roster).toEqual(floorsRoster(setFloors(SET)));
  });
  it("starts from its first floor again after a run", () => {
    const a = open(SET);
    clearFloor(a);
    until(a, () => a.phase === "intermission");
    a.start();
    expect(a.raid.spire).toMatchObject({
      floor: 12,
      startFloor: 12,
      set: { cleared: 0 },
    });
  });
  it("hands its rule the raiders, the foes and the damage", () => {
    const rule: SpireFloorRule = {
      raider: (p) => void (p.dashCd = 0),
      foe: (p) => void (p.hp = 77),
      damage: ({ target, amount }) => (target.echo ? 0 : amount),
    };
    const a = open(SET, rule),
      foe = a.players.find((p) => p.echo)!;
    expect(a.heroes()[0].dashCd).toBe(0);
    expect(foe.hp).toBe(77);
    a.damage(foe, 50, "p0");
    expect(foe.hp).toBe(77);
  });
  it("scales its floors' numbers by its difficulty", () => {
    const hit = (
      scale?: SpireFloorSet["scale"],
      partyPower?: SpireFloorSet["partyPower"],
    ) => {
      const difficulty = scale ? "hard" : "normal",
        a = open({ ...SET, difficulty, scale, partyPower }),
        foe = a.players.find((p) => p.echo)!,
        [hero] = a.heroes();
      for (const p of [foe, hero])
        Object.assign(p, { statuses: [], immuneUntil: 0, hp: 500 });
      a.damage(foe, 40, hero.id);
      a.damage(hero, 40, foe.id);
      return { dealt: 500 - foe.hp, taken: 500 - hero.hp };
    };
    const normal = hit(),
      hard = hit({ power: 1.5, armour: 0.5 });
    expect(hard.dealt / normal.dealt).toBeCloseTo(0.5, 1);
    expect(hard.taken / normal.taken).toBeCloseTo(1.5, 1);
    // This raider is alone: the first of a party's four numbers.
    expect(hit(undefined, [2, 1, 1, 1]).taken / normal.taken).toBeCloseTo(2, 1);
  });
  it("sends one more wave, its first again, and a minute for it when asked", () => {
    const longer = { ...SET, extraWave: true };
    expect(setWaves(SET, 12, 1)).toEqual(spireWaves(12, 1));
    expect(setWaves(longer, 12, 1)).toEqual([
      ...spireWaves(12, 1),
      spireWaves(12, 1)[0],
    ]);
    expect(setLimit(longer, 12, 1)).toBe(spireScale(12, 1).limit + 60);
    // The captain comes alone, as ever.
    expect(setWaves(longer, 5, 1)).toEqual([]);
    expect(setLimit(longer, 5, 1)).toBe(spireScale(5, 1).limit);
    expect(open(longer).raid.spire).toMatchObject({
      waves: spireWaves(12, 1).length + 1,
      limit: setLimit(longer, 12, 1),
    });
  });
  it("says why a room can't play it", () => {
    const problem = (floors: number[], zone = 1) =>
      floorSetProblem({ ...SET, floors }, zone);
    expect(problem([...SET.floors])).toBeUndefined();
    expect(problem([])).toMatch(/no floors/);
    expect(problem([3, 3])).toMatch(/twice/);
    expect(problem([3, 999])).toMatch(/no floor 999/);
    expect(problem([3, 15])).toMatch(/zone 2/);
    expect(() =>
      createSpireArena("SET", 1).playFloorSet({ ...SET, floors: [20] }),
    ).toThrow(/zone 2/);
  });
  it("leaves a climb without one", () => {
    const a = createSpireArena("CLIMB", 1);
    a.add("p0", "P0", "voltkit");
    a.configureSpire({ startFloor: 1, ceiling: 9 });
    a.start();
    expect(a.raid.spire!.set).toBeUndefined();
  });
});
