import { describe, expect, it } from "vitest";
import { Arena } from "../../apps/server/src/simulation.js";
import {
  CHARACTERS,
  maxHealth,
  COMBOS,
  RULES,
  STATUS_RULES,
  TREMOR,
  blankInput,
  blocked,
  useObstacles,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index.js";

// Terradon's rework (30 Nov 2026): Aftershock and Mountain Wake in place of
// Mud Mire and Tremor, and (1 Dec) Shell Ricochet in place of Shell Bash.
// It was the slowest
// champion and the only brawler with no way to close a gap, and hardly anyone
// played it; now it shapes the court, punishes running and walks in as a
// mountain.

const duel = (enemy: CharacterId = "voltkit") => {
  const a = new Arena("TERR", "duel");
  a.add("me", "Me", "terradon");
  a.add("them", "Them", enemy);
  a.start();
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
const skill = (id: string) =>
  CHARACTERS.terradon.skills.find((k) => k.id === id)!;
/** Open ground on the classic arena's top row. */
const Y = 150;

describe("Shell Ricochet", () => {
  it("shoots along the aim and hits each enemy it passes once", () => {
    const { a, me, them } = duel();
    place(me, 300, Y, 700, Y);
    place(them, 500, Y);
    const hp = them.hp;
    a.cast(me, skill("shell-ricochet"));
    expect(me.ricochet?.left).toBe(2);
    expect(a.has(me, "brace")).toBe(true);
    ticks(a, 30);
    expect(hp - them.hp).toBe(16);
    expect(me.x).toBeGreaterThan(700);
    // Its bounces end with its dash.
    expect(me.ricochet).toBeUndefined();
  });
  it("bounces off a wall instead of sliding along it", () => {
    const { a, me, them } = duel();
    place(them, 1400, 800);
    // Straight up from near the top edge: off the court's edge and back down.
    place(me, 300, 120, 300, 0);
    a.cast(me, skill("shell-ricochet"));
    let lowest = me.y;
    for (let i = 0; i < 30; i++) {
      a.tick();
      lowest = Math.min(lowest, me.y);
    }
    expect(lowest).toBeLessThan(80);
    expect(me.y).toBeGreaterThan(300);
    expect(me.ricochet).toBeUndefined();
  });
  it("bounces only as often as it may, then slides", () => {
    const { a, me, them } = duel();
    place(them, 1400, 800);
    // Squeezed between the top edge and nowhere to go: two bounces, then
    // a plain dash that stops against the edge.
    place(me, 300, 120, 300, 0);
    a.cast(me, { ...skill("shell-ricochet"), ricochet: { bounces: 0 } });
    ticks(a, 30);
    expect(me.y).toBeLessThan(120);
  });
  it("a later dash slides as usual", () => {
    const { a, me, them } = duel();
    place(them, 1400, 800);
    place(me, 300, 120, 300, 0);
    a.cast(me, skill("shell-ricochet"));
    ticks(a, 30);
    // An old ricochet left on the fighter would make this dash bounce.
    me.ricochet = { left: 2, until: a.time - 0.01 };
    place(me, 300, 120, 300, 0);
    me.dashX = 0;
    me.dashY = -900;
    me.dashUntil = a.time + 0.4;
    ticks(a, 12);
    expect(me.y).toBeLessThan(120);
  });
});

describe("Aftershock", () => {
  it("can't touch an enemy who stands still", () => {
    const { a, me, them } = duel();
    place(me, 300, Y);
    place(them, 500, Y);
    a.cast(me, skill("aftershock"));
    const hp = them.hp;
    ticks(a, 30 * 3 + 2);
    expect(them.hp).toBe(hp);
  });
  it("hurts and slows an enemy who walks on the shaking ground", () => {
    const { a, me, them } = duel();
    place(me, 300, Y);
    place(them, 500, Y);
    a.cast(me, skill("aftershock"));
    const hp = them.hp;
    // Walks 6 px a tick: 90 px a half second, over the 50 px it allows.
    for (let i = 0; i < 16; i++) {
      them.y += 6;
      a.tick();
    }
    expect(hp - them.hp).toBe(6);
    expect(a.has(them, "slow")).toBe(true);
    // Marked for the combo.
    expect(them.statuses.some((s) => s.kind === "mark")).toBe(true);
  });
  it("stuns an enemy who dashes or jumps on it", () => {
    const { a, me, them } = duel();
    place(me, 300, Y);
    place(them, 500, Y);
    a.cast(me, skill("aftershock"));
    a.tick();
    them.jumpUntil = a.time + 0.4;
    ticks(a, 16);
    expect(a.has(them, "stun")).toBe(true);
  });
  it("stops at its edge, and moves with Terradon", () => {
    const { a, me, them } = duel();
    place(me, 300, Y);
    place(them, 300 + 320 + RULES.radius + 40, Y);
    a.cast(me, skill("aftershock"));
    const hp = them.hp;
    for (let i = 0; i < 16; i++) {
      them.y += 6;
      a.tick();
    }
    expect(them.hp).toBe(hp);
    me.x = 400;
    a.tick();
    expect(a.zones[0].x).toBe(400);
  });
});

describe("Shaken", () => {
  it("Shell Ricochet hits a Shaken enemy 30% harder and stuns it", () => {
    expect(COMBOS.terradon).toMatchObject({
      setup: "aftershock",
      payoff: "shell-ricochet",
      status: "stun",
    });
    const { a, me, them } = duel();
    place(me, 300, Y);
    place(them, 500, Y);
    a.cast(me, skill("aftershock"));
    for (let i = 0; i < 16; i++) {
      them.y += 6;
      a.tick();
    }
    expect(them.statuses.some((s) => s.kind === "mark")).toBe(true);
    me.cooldowns.fill(0);
    place(me, me.x, me.y, them.x, them.y);
    const hp = them.hp;
    a.cast(me, skill("shell-ricochet"));
    for (let i = 0; i < 20 && them.hp === hp; i++) a.tick();
    expect(hp - them.hp).toBeCloseTo(16 * 1.3, 0);
    expect(a.has(them, "stun")).toBe(true);
  });
});

describe("Mountain Wake", () => {
  it("makes Terradon a faster, bigger mountain no slow or knockback moves", () => {
    const { a, me, them } = duel();
    place(me, 300, Y);
    place(them, 1400, 900);
    a.cast(me, skill("mountain-wake"));
    expect(a.has(me, "giant")).toBe(true);
    expect(a.hitRadius(me)).toBeCloseTo(RULES.radius * STATUS_RULES.giantSize);
    a.status(me, "slow", 2);
    expect(a.has(me, "slow")).toBe(false);
    expect(a.has(me, "brace")).toBe(true);
    // Walks 40% faster.
    me.lastInput = { ...blankInput(), dx: 1, aimX: 900, aimY: Y };
    const from = me.x;
    ticks(a, 30);
    const giant = me.x - from;
    const { a: b, me: plain } = duel();
    place(plain, 300, Y);
    plain.lastInput = { ...blankInput(), dx: 1, aimX: 900, aimY: Y };
    ticks(b, 30);
    expect(giant / (plain.x - 300)).toBeCloseTo(STATUS_RULES.giantSpeed, 1);
    ticks(a, 30 * 4);
    expect(a.has(me, "giant")).toBe(false);
  });
  it("tramples an enemy it walks into, once a second", () => {
    const { a, me, them } = duel();
    place(me, 300, Y);
    place(them, 340, Y);
    a.cast(me, skill("mountain-wake"));
    a.tick();
    const hp = 0 + them.hp;
    expect(maxHealth("voltkit", "duel") - hp).toBe(18);
    // Back in contact at once: no second trample until a second has passed.
    place(them, 340, Y);
    ticks(a, 10);
    expect(them.hp).toBe(hp);
    place(them, me.x + 40, Y);
    ticks(a, 25);
    expect(them.hp).toBe(hp - 18);
  });
});

it("Cragmuff's raid slams still hit with the old Tremor", () => {
  expect(TREMOR).toMatchObject({
    id: "tremor",
    kind: "nova",
    damage: 36,
    radius: 230,
    ground: true,
  });
  expect(CHARACTERS.terradon.skills.some((k) => k.id === "tremor")).toBe(false);
});

it("Shell Ricochet's aim preview shows each leg of its path off the walls", async () => {
  const { previewShape } = await import("../../apps/client/src/skill-preview");
  const roll = CHARACTERS.terradon.skills.find(
    (k) => k.id === "shell-ricochet",
  )!;
  useObstacles([]);
  // Up into the top edge from near it: a short leg up, then back down.
  const shape = previewShape(roll, { x: 300, y: 120 }, { x: 300, y: 0 });
  expect(shape.polygons.length).toBe(2);
  // In the open, one straight lane as long as the roll.
  const open = previewShape(roll, { x: 300, y: 450 }, { x: 900, y: 450 });
  expect(open.polygons.length).toBe(1);
});
