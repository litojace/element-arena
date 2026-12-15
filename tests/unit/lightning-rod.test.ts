import { describe, expect, it } from "vitest";
import { Arena } from "../../apps/server/src/simulation.js";
import {
  CHARACTERS,
  blankInput,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index.js";

// Voltkit's Lightning Rod (1 Dec 2026, in place of Ball Lightning): a rod at
// the aim, and a line from Voltkit to it that hits every enemy it crosses.

const duel = (enemy: CharacterId = "terradon") => {
  const a = new Arena("ROD", "duel");
  a.add("me", "Me", "voltkit");
  a.add("them", "Them", enemy);
  a.start();
  // These tests aim at the old Classic's blocks (LEGACY_ARENAS, frozen).
  a.legacyCourts = true;
  a.phase = "playing";
  a.deadline = 999;
  const [me, them] = a.players;
  return { a, me, them };
};
const place = (p: Fighter, x: number, y: number, aimX = x + 100, aimY = y) => {
  Object.assign(p, { x, y, vx: 0, vy: 0 });
  p.lastInput = { ...blankInput(), aimX, aimY };
  p.angle = Math.atan2(aimY - y, aimX - x);
};
const ticks = (a: Arena, n: number) => {
  for (let i = 0; i < n; i++) a.tick();
};
const rod = CHARACTERS.voltkit.skills.find((k) => k.id === "lightning-rod")!;
/** Open ground on the classic arena's top row. */
const Y = 150;

describe("Lightning Rod", () => {
  it("is planted at the aim, up to 450 px away", () => {
    const { a, me, them } = duel();
    place(them, 1400, 800);
    place(me, 200, Y, 1500, Y);
    a.cast(me, rod);
    const zone = a.zones.find((z) => z.ability.id === "lightning-rod")!;
    expect(zone.x).toBeCloseTo(650);
    expect(zone.y).toBeCloseTo(Y);
  });
  it("its line hits an enemy it crosses, at most every half second", () => {
    const { a, me, them } = duel();
    place(me, 200, Y, 600, Y);
    place(them, 400, Y);
    const hp = them.hp;
    a.cast(me, rod);
    a.tick();
    expect(hp - them.hp).toBe(rod.damage);
    expect(a.has(them, "paralysis")).toBe(true);
    // Still on the line: not again until half a second has passed.
    ticks(a, 10);
    expect(hp - them.hp).toBe(rod.damage);
    ticks(a, 6);
    expect(hp - them.hp).toBe(rod.damage * 2);
  });
  it("misses an enemy off the line, and Voltkit sweeps it onto them", () => {
    const { a, me, them } = duel();
    place(me, 200, Y, 600, Y);
    place(them, 400, Y + 150);
    const hp = them.hp;
    a.cast(me, rod);
    ticks(a, 10);
    expect(them.hp).toBe(hp);
    // Voltkit steps down: the line now runs from (200, 450) to the rod
    // through (400, 300), where the enemy stands.
    place(me, 200, Y + 300, 600, Y);
    a.tick();
    expect(hp - them.hp).toBe(rod.damage);
  });
  it("is cut by a wall in between", () => {
    const { a, me, them } = duel();
    // The classic arena's top left block spans x 490–580, y 240–370.
    place(me, 380, 300, 700, 300);
    place(them, 640, 300);
    const hp = them.hp;
    a.cast(me, rod);
    ticks(a, 20);
    expect(them.hp).toBe(hp);
  });
  it("fades while Voltkit is more than 750 px from it", () => {
    const { a, me, them } = duel();
    place(me, 200, Y, 600, Y);
    place(them, 1400, 800);
    a.cast(me, rod);
    // Voltkit runs far off; an enemy on the line between them is safe.
    place(me, 1450, Y);
    place(them, 1000, Y);
    const hp = them.hp;
    ticks(a, 10);
    expect(them.hp).toBe(hp);
  });
  it("ends after 3 seconds", () => {
    const { a, me, them } = duel();
    place(them, 1400, 800);
    place(me, 200, Y, 600, Y);
    a.cast(me, rod);
    ticks(a, 30 * 3 + 2);
    expect(a.zones.some((z) => z.ability.id === "lightning-rod")).toBe(false);
  });
});
