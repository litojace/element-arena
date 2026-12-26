import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  blankInput,
  type Fighter,
  type Snapshot,
} from "../../packages/shared/src/index";
import { Arena } from "../../apps/server/src/simulation";
import { measuredPushes } from "../../apps/client/src/networking/measured-push";

/** A duel on the server, `them` 120 px to the right of `foe`, both still. */
function duel(foe = "tidefin", them = "pyranda", x = 700) {
  const arena = new Arena("PUSH");
  const source = arena.add("foe", "Foe", foe as never);
  const target = arena.add("them", "Them", them as never);
  arena.phase = "playing";
  arena.deadline = arena.time + 600;
  Object.assign(source, { x: x - 120, y: 370, ult: 100 });
  Object.assign(target, { x, y: 370, hp: 1000 });
  return { arena, source, target };
}
const copy = (arena: Arena) => structuredClone(arena.snapshot()) as Snapshot;
const all = Object.values(CHARACTERS).flatMap((c) => [c.basic, ...c.skills]);

/** What `act` did to `them` in one tick, and what is read back from it. */
function read(arena: Arena, act: () => void) {
  const was = copy(arena),
    seen = arena.serial;
  act();
  const now = copy(arena);
  const at = (s: Snapshot) => s.players.find((p) => p.id === "them")!;
  return {
    push: measuredPushes(
      was,
      now,
      now.events.filter((e) => e.id > seen),
    )?.get("them"),
    moved: { x: at(now).x - at(was).x, y: at(now).y - at(was).y },
  };
}
const submit = (arena: Arena, p: Fighter, input: object) =>
  arena.submit(p, { ...blankInput(), seq: p.ack + 1, ...input });

describe("the push a snapshot's hits gave another fighter", () => {
  it("is where every pushing ability sent it", () => {
    const pushing = all.filter((a) => Math.abs(a.knockback) >= 5);
    expect(pushing.length).toBeGreaterThan(20);
    expect(pushing.filter((a) => a.knockback < 0)).not.toEqual([]);
    for (const ability of pushing) {
      const { arena, target } = duel();
      const { push, moved } = read(arena, () =>
        arena.damage(target, 1, "foe", ability),
      );
      expect(
        moved.x * Math.sign(ability.knockback),
        ability.id,
      ).toBeGreaterThan(4);
      expect(push?.x, ability.id).toBeCloseTo(moved.x, 6);
      expect(push?.y, ability.id).toBeCloseTo(moved.y, 6);
    }
  });

  it("ends at the wall the fighter was knocked into", () => {
    const strong = all.reduce((a, b) => (b.knockback > a.knockback ? b : a));
    const { arena, target } = duel(
      "tidefin",
      "pyranda",
      RULES.width - RULES.radius - 45,
    );
    const { push, moved } = read(arena, () =>
      arena.damage(target, 1, "foe", strong),
    );
    expect(moved.x).toBeGreaterThan(0);
    expect(moved.x).toBeLessThan(strong.knockback / 2);
    expect(push?.x).toBeCloseTo(moved.x, 6);
  });

  it("adds up over the hits of one snapshot", () => {
    const { arena, target } = duel();
    const { push, moved } = read(arena, () => {
      arena.damage(target, 1, "foe", CHARACTERS.tidefin.basic);
      arena.damage(target, 1, "foe", CHARACTERS.tidefin.basic);
    });
    expect(moved.x).toBeCloseTo(2 * CHARACTERS.tidefin.basic.knockback, 6);
    expect(push?.x).toBeCloseTo(moved.x, 6);
  });

  it("leaves the fighter's own step out of it, before the hit or after", () => {
    // `foe` acts first in the tick, then `them` walks; and the other way.
    for (const first of ["foe", "them"]) {
      const arena = new Arena("PUSH");
      const ids = first === "foe" ? ["foe", "them"] : ["them", "foe"];
      for (const id of ids)
        arena.add(id, id, id === "foe" ? "terradon" : "pyranda");
      arena.phase = "playing";
      arena.deadline = arena.time + 600;
      const by = (id: string) => arena.players.find((p) => p.id === id)!;
      Object.assign(by("foe"), { x: 700, y: 370 });
      Object.assign(by("them"), { x: 760, y: 370, hp: 1000 });
      let found = 0;
      for (let i = 0; i < 30 && !found; i++) {
        const { push, moved } = read(arena, () => {
          submit(arena, by("foe"), { basic: true, aimX: 1200, aimY: 370 });
          submit(arena, by("them"), { dy: -1, aimX: 0, aimY: 370 });
          arena.tick();
        });
        if (!push) continue;
        found++;
        const step = by("them").vy / RULES.tick;
        expect(step).toBeLessThan(-3);
        expect(push.x).toBeCloseTo(moved.x, 0);
        // Upward it went one step, and the push's own small share.
        expect(Math.abs(push.y - (moved.y - step))).toBeLessThan(1.5);
      }
      expect(found, first).toBe(1);
    }
  });

  it("is none for a hit that doesn't push, or no hit", () => {
    const still = all.find((a) => a.knockback === 0 && !a.pop && !a.burst)!;
    const hit = duel();
    const { push } = read(hit.arena, () =>
      hit.arena.damage(hit.target, 1, "foe", still),
    );
    expect(push, still.id).toBeUndefined();
    const { arena } = duel();
    expect(read(arena, () => arena.tick()).push).toBeUndefined();
  });

  it("is Live Wire's yank, less the run that strained the wire", () => {
    const { arena, source, target } = duel("coilemur");
    submit(arena, source, { skill: 2, aimX: target.x, aimY: target.y });
    let yanked = 0;
    for (let i = 0; i < 90 && !yanked; i++) {
      submit(arena, target, { dx: 1, aimX: 0, aimY: target.y });
      const { push, moved } = read(arena, () => arena.tick());
      if (!push) continue;
      yanked = push.x;
      expect(push.x).toBeLessThan(moved.x + 0.5);
      expect(push.x).toBeCloseTo(moved.x - target.vx / RULES.tick, 0);
    }
    expect(yanked).toBeLessThan(-150);
  });

  it("is a grab's drag to the thrower's arm, once, then its throw", () => {
    const { arena, source, target } = duel("shadopus");
    const slot = CHARACTERS.shadopus.skills.findIndex((a) => a.throw);
    submit(arena, source, { skill: slot, aimX: target.x, aimY: target.y });
    const drags: { push: number; moved: number }[] = [];
    for (let i = 0; i < 60; i++) {
      const { push, moved } = read(arena, () => arena.tick());
      if (push) drags.push({ push: push.x, moved: moved.x });
    }
    expect(drags).toHaveLength(2);
    for (const { push, moved } of drags) expect(push).toBeCloseTo(moved, 6);
    expect(drags[0].push).toBeLessThan(-40);
    expect(drags[1].push).toBeGreaterThan(250);
  });

  it("is none for a raid boss, which its fight alone moves, nor for a dash", () => {
    const raid = { raid: {} } as Partial<Snapshot>;
    const boss = duel();
    const was = { ...copy(boss.arena), ...raid },
      seen = boss.arena.serial;
    boss.target.raidBoss = true;
    boss.arena.damage(boss.target, 1, "foe", CHARACTERS.tidefin.basic);
    boss.target.x += 24; // its own charge
    const now = { ...copy(boss.arena), ...raid };
    expect(
      measuredPushes(
        was,
        now,
        now.events.filter((e) => e.id > seen),
      ),
    ).toBeUndefined();

    const { arena, target } = duel();
    submit(arena, target, { dx: 1, dash: true, aimX: 1200, aimY: 370 });
    for (let i = 0; i < 6; i++) {
      const before = { ...copy(arena), ...raid },
        from = arena.serial;
      // Struck by plain damage before its step, or after it.
      if (i % 2) arena.damage(target, 1, "foe");
      submit(arena, target, { dx: 1, aimX: 1200, aimY: 370 });
      arena.tick();
      if (!(i % 2)) arena.damage(target, 1, "foe");
      const after = { ...copy(arena), ...raid };
      expect(after.players[1].x - before.players[1].x).toBeGreaterThan(5);
      expect(
        measuredPushes(
          before,
          after,
          after.events.filter((e) => e.id > from),
        ),
        `tick ${i}`,
      ).toBeUndefined();
    }
  });

  it("is none for a fighter that blinked or was swapped in the same tick", () => {
    const { arena, target } = duel();
    const { push } = read(arena, () => {
      arena.damage(target, 1, "foe", CHARACTERS.tidefin.basic);
      const from = { x: target.x, y: target.y };
      target.x += 300;
      arena.event("burst", target, 0, undefined, "them", "blink");
      Object.assign(arena.events.at(-1)!, { tx: from.x, ty: from.y });
    });
    expect(push).toBeUndefined();
  });
});
