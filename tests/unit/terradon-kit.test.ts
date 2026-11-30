import { describe, expect, it } from "vitest";
import { Arena } from "../../apps/server/src/simulation.js";
import {
  CHARACTERS,
  COMBOS,
  RULES,
  STATUS_RULES,
  TREMOR,
  blankInput,
  blocked,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index.js";

// Terradon's rework (30 Nov 2026): Bedrock Pillar, Aftershock and Mountain
// Wake in place of Shell Bash, Mud Mire and Tremor. It was the slowest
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
/** Bedrock Pillar rises 0.4 s after it is cast (its crack shows first). */
const rise = (a: Arena) => ticks(a, 13);

describe("Bedrock Pillar", () => {
  it("rises at the aim, up to 450 px, and is a wall until it crumbles", () => {
    const { a, me, them } = duel();
    place(me, 300, Y, 600, Y);
    place(them, 1400, 900);
    const court = a.walls();
    a.cast(me, skill("bedrock-pillar"));
    const pillar = a.zones.find((z) => z.ability.id === "bedrock-pillar")!;
    expect(pillar.x).toBeCloseTo(600);
    // Only a crack at first: no wall yet.
    expect(a.walls()).toBe(court);
    expect(blocked(600, Y)).toBe(false);
    rise(a);
    expect(a.walls()).toHaveLength(court.length + 1);
    // Nobody can stand in it, and nothing sees or shoots through it.
    expect(blocked(600, Y)).toBe(true);
    expect(a.lineClear({ x: 500, y: Y }, { x: 700, y: Y })).toBe(false);
    ticks(a, 30 * 4 + 2);
    expect(a.zones.some((z) => z.ability.id === "bedrock-pillar")).toBe(false);
    // Gone: the court's own walls again (the same list, not a copy).
    expect(a.walls()).toBe(court);
    expect(blocked(600, Y)).toBe(false);
  });
  it("stops at 450 px when aimed farther", () => {
    const { a, me } = duel();
    place(me, 300, Y, 1500, Y);
    a.cast(me, skill("bedrock-pillar"));
    expect(a.zones[0].x).toBeCloseTo(750);
  });
  it("pushes an enemy standing on the spot off it and hurts it", () => {
    const { a, me, them } = duel();
    place(me, 300, Y, 600, Y);
    place(them, 600, Y);
    const hp = them.hp;
    a.cast(me, skill("bedrock-pillar"));
    expect(them.hp).toBe(hp);
    rise(a);
    expect(hp - them.hp).toBe(12);
    expect(blocked(them.x, them.y)).toBe(false);
  });
  it("misses an enemy who steps off the crack in time", () => {
    const { a, me, them } = duel();
    place(me, 300, Y, 600, Y);
    place(them, 600, Y);
    const hp = them.hp;
    a.cast(me, skill("bedrock-pillar"));
    place(them, 600, Y + 120);
    rise(a);
    expect(them.hp).toBe(hp);
  });
  it("never pushes anyone out of the court, and breaks when there is no room", () => {
    // By the right edge: pushed left, onto the court, never past its edge.
    const { a, me, them } = duel();
    place(me, RULES.width - 400, Y, RULES.width - 30, Y);
    place(them, RULES.width - 40, Y);
    a.cast(me, skill("bedrock-pillar"));
    rise(a);
    expect(a.zones.some((z) => z.ability.id === "bedrock-pillar")).toBe(true);
    expect(them.x).toBeLessThan(RULES.width - RULES.radius);
    expect(blocked(them.x, them.y)).toBe(false);
    // In the top left corner, two pillars already standing to its right and
    // below: no open side to step to, so the third breaks; the enemy stays
    // where it was (and is still hurt).
    const c = duel();
    const raise = (x: number, y: number) => {
      place(c.me, 400, 400, x, y);
      c.a.cast(c.me, skill("bedrock-pillar"));
      rise(c.a);
    };
    place(c.them, 1400, 800);
    raise(150, 40);
    raise(40, 150);
    const walls = c.a.walls().length;
    place(c.them, 40, 40);
    const hp = c.them.hp;
    raise(40, 40);
    expect(c.a.walls().length).toBe(walls);
    expect([c.them.x, c.them.y]).toEqual([40, 40]);
    expect(hp - c.them.hp).toBe(12);
  });
  it("stops a shot that would cross it", () => {
    const { a, me, them } = duel();
    place(me, 300, Y, 600, Y);
    place(them, 900, Y, 300, Y);
    a.cast(me, skill("bedrock-pillar"));
    rise(a);
    const hp = me.hp;
    // Voltkit's basic attack, aimed straight at Terradon behind the pillar.
    a.cast(them, CHARACTERS.voltkit.basic);
    ticks(a, 30);
    expect(me.hp).toBe(hp);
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
  it("a pillar rising under a Shaken enemy hits 30% harder and roots it", () => {
    expect(COMBOS.terradon).toMatchObject({
      setup: "aftershock",
      payoff: "bedrock-pillar",
      status: "root",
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
    a.cast(me, skill("bedrock-pillar"));
    rise(a);
    expect(hp - them.hp).toBeCloseTo(12 * 1.3, 0);
    expect(a.has(them, "root")).toBe(true);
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
    expect(CHARACTERS.voltkit.health - hp).toBe(18);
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
