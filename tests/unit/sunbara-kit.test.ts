import { describe, expect, it } from "vitest";
import { Arena } from "../../apps/server/src/simulation.js";
import {
  CHARACTERS,
  allySkill,
  blankInput,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index.js";

// Sunbara's heals reach teammates where they are (30 Nov 2026): Warm Spring
// goes down at the aim and Sunlink (in place of Sanctuary, a glade round
// Sunbara) locks a ray of sun onto an ally. Before, teammates rarely stood in
// a zone at Sunbara's feet, so about three quarters of its healing went to
// Sunbara itself.

/** A 2v2: me and my ally (blue) against two Terradons. */
const teams = (ally: CharacterId = "voltkit") => {
  const a = new Arena("SUNB", "teams");
  // Join order alternates teams: 0 and 2 blue, 1 and 3 red.
  a.add("me", "Me", "sunbara");
  a.add("r1", "R1", "terradon");
  a.add("ally", "Ally", ally);
  a.add("r2", "R2", "terradon");
  a.start();
  a.phase = "playing";
  a.deadline = 999;
  const [me, r1, mate, r2] = a.players;
  // The enemies far off on the bottom row.
  place(r1, 1500, 1000);
  place(r2, 1600, 1000);
  return { a, me, mate };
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
  CHARACTERS.sunbara.skills.find((k) => k.id === id)!;
/** Open ground on the classic arena's top row. */
const Y = 150;

describe("Warm Spring", () => {
  it("goes down at the aim, up to its reach, and heals the ally there", () => {
    const { a, me, mate } = teams();
    place(me, 300, Y, 800, Y);
    place(mate, 800, Y);
    mate.hp = 50;
    a.cast(me, skill("warm-spring"));
    const zone = a.zones.find((z) => z.ability.id === "warm-spring")!;
    expect(zone.x).toBeCloseTo(800);
    expect(zone.y).toBeCloseTo(Y);
    ticks(a, 30 * 4);
    // 7 ticks of 5 over 3.5 s.
    expect(mate.hp).toBeCloseTo(50 + 7 * 5, 0);
  });
  it("stops at 600 px when aimed farther", () => {
    const { a, me } = teams();
    place(me, 300, Y, 1500, Y);
    a.cast(me, skill("warm-spring"));
    const zone = a.zones.find((z) => z.ability.id === "warm-spring")!;
    expect(zone.x).toBeCloseTo(900);
  });
});

describe("Sunlink", () => {
  it("locks onto the ally nearest the aim and heals it as it walks away", () => {
    const { a, me, mate } = teams();
    place(me, 300, Y, 700, Y);
    place(mate, 700, Y);
    mate.hp = 40;
    a.cast(me, skill("sunlink"));
    expect(me.tether?.target).toBe(mate.id);
    // The ally walks off; the link holds (within 800 px) and keeps healing.
    for (let i = 0; i < 30; i++) {
      mate.x += 6;
      a.tick();
    }
    expect(me.tether?.target).toBe(mate.id);
    ticks(a, 30 * 4);
    // 16 ticks of 3 over 4 s.
    expect(mate.hp).toBeCloseTo(40 + 16 * 3, 0);
    expect(me.tether).toBeUndefined();
  });
  it("snaps when the ally gets more than 800 px away", () => {
    const { a, me, mate } = teams();
    place(me, 300, Y, 700, Y);
    place(mate, 700, Y);
    a.cast(me, skill("sunlink"));
    expect(me.tether?.target).toBe(mate.id);
    place(mate, 1200, Y);
    a.tick();
    expect(me.tether).toBeUndefined();
  });
  it("never picks an enemy, even one right on the aim", () => {
    const { a, me, mate } = teams();
    const enemy = a.players[1];
    place(me, 300, Y, 600, Y);
    place(enemy, 600, Y);
    place(mate, 300, Y + 200);
    a.cast(me, skill("sunlink"));
    expect(me.tether?.target).toBe(mate.id);
  });
  it("links Sunbara itself, at three quarters of the healing, with no ally in reach", () => {
    const { a, me, mate } = teams();
    place(me, 300, Y, 700, Y);
    place(mate, 1500, 700);
    me.hp = 60;
    a.cast(me, skill("sunlink"));
    expect(me.tether?.target).toBe(me.id);
    ticks(a, 30 * 5);
    expect(me.hp).toBeCloseTo(60 + 16 * 2.25, 0);
  });
});

describe("ally skills", () => {
  it("are Warm Spring and Sunlink only: the automatic aim picks a teammate for them", () => {
    const ally = Object.values(CHARACTERS).flatMap((c) =>
      c.skills.filter((k) => allySkill(k)).map((k) => k.id),
    );
    expect(ally).toEqual(["warm-spring", "sunlink"]);
  });
});
