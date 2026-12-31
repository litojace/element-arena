import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  blankInput,
  maxHealth,
  type CharacterId,
  type Fighter,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import { BotBrain, type BotLevel } from "../../apps/server/src/bot";
import {
  areaWorth,
  bathOf,
  goForIt,
  intoBath,
  landsOnArea,
} from "../../apps/server/src/bot-answer-healing";
import { heals } from "../../apps/server/src/bot-healing-zone";

// Rivals answer a hurt fighter that heals in its own zone (27 Dec 2026:
// once bots stayed in their bath, a free-for-all let one heal in peace).

const SPRING = CHARACTERS.sunbara.skills.find(heals)!;
/** Open ground on Classic's top row. */
const BATH = { x: 700, y: 150 };
type Spot = { x: number; y: number };

/** A round under way on Classic with Sunbara S at `share` in its own bath. */
function scene(
  others: [string, CharacterId, Spot][],
  share = 0.5,
  at: Spot = BATH,
) {
  const arena = new Arena("answer", others.length > 1 ? "ffa" : "duel");
  arena.add("S", "S", "sunbara");
  for (const [id, c] of others) arena.add(id, id, c);
  arena.start();
  arena.phase = "playing";
  arena.deadline = 999;
  arena.hazardClock = arena.time;
  arena.time += 20;
  arena.orbs = [];
  arena.nextOrb = arena.time + 60;
  const by = (id: string) => arena.players.find((p) => p.id === id)!;
  for (const [id, , spot] of [["S", "sunbara", at], ...others] as [
    string,
    CharacterId,
    Spot,
  ][])
    Object.assign(by(id), spot, { vx: 0, vy: 0, dashAt: 0, ult: 0 });
  const s = by("S");
  s.lastInput = { ...blankInput(), aimX: BATH.x, aimY: BATH.y };
  arena.cast(s, SPRING);
  Object.assign(arena.zones.at(-1)!, BATH);
  s.hp = maxHealth("sunbara", arena.mode, arena.players.length) * share;
  return { arena, s, by };
}
/** Who a bot in `p`'s seat goes for first. */
function firstTarget(arena: Arena, p: Fighter, level: BotLevel) {
  const brain = new BotBrain(p.id, level, 3);
  brain.think(arena, p);
  return brain.target;
}

describe("a hurt rival in its own healing zone", () => {
  it("is known by the zone's data: hurt, inside, and time left in it", () => {
    const { arena, s } = scene([["A", "glacelle", { x: 1000, y: 150 }]]);
    expect(bathOf(arena, s)).toBeDefined();
    s.x += 400;
    expect(bathOf(arena, s)).toBeUndefined();
    s.x -= 400;
    s.hp = maxHealth("sunbara", "duel", 2);
    expect(bathOf(arena, s)).toBeUndefined();
    s.hp /= 2;
    arena.zones.at(-1)!.until = arena.time + 0.2;
    expect(bathOf(arena, s)).toBeUndefined();
  });

  it("draws a rival that has two to choose from, a beginner's not", () => {
    // Pyranda P stands a little nearer to A than Sunbara does.
    const seats: [string, CharacterId, Spot][] = [
      ["A", "glacelle", { x: 1040, y: 150 }],
      ["P", "pyranda", { x: 1040, y: 440 }],
    ];
    const { arena, s, by } = scene(seats, 0.85);
    const zones = arena.zones;
    expect(firstTarget(arena, by("A"), "hard")).toBe("S");
    expect(goForIt(arena, s, 0.2)).toBeLessThan(goForIt(arena, s, 1) / 4);
    arena.zones = [];
    expect(firstTarget(arena, by("A"), "hard")).toBe("P");
    arena.zones = zones;
  });

  it("makes area skills worth more, and other skills no more", () => {
    const { arena, s } = scene([["A", "glacelle", { x: 1000, y: 150 }]]);
    const [area, other] = [
      CHARACTERS.pyranda.skills.find(landsOnArea)!,
      CHARACTERS.voltkit.skills.find((a) => a.kind === "projectile")!,
    ];
    expect(areaWorth(arena, s, area, 1)).toBeGreaterThan(1.3);
    expect(areaWorth(arena, s, other, 1)).toBe(1);
    expect(areaWorth(arena, s, area, 0)).toBe(1);
    arena.zones = [];
    expect(areaWorth(arena, s, area, 1)).toBe(1);
  });

  it("gets area skills put toward the middle of its circle", () => {
    const rim = { x: BATH.x + 110, y: BATH.y };
    const { arena, s } = scene(
      [["A", "glacelle", { x: 1000, y: 150 }]],
      0.5,
      rim,
    );
    const area = CHARACTERS.glacelle.skills.find(landsOnArea)!;
    const aim = intoBath(arena, s, area, rim, 1);
    expect(aim.x).toBeLessThan(rim.x - 30);
    expect(aim.x).toBeGreaterThan(BATH.x);
    arena.zones = [];
    expect(intoBath(arena, s, area, rim, 1)).toEqual(rim);
  });
});

it("heals, support zones and Lightning Rod are not area skills to drop in a bath", () => {
  expect(landsOnArea(SPRING)).toBe(false);
  expect(CHARACTERS.voltkit.skills.filter(landsOnArea)).toEqual([]);
});
