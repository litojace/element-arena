import { describe, expect, it } from "vitest";
import type { RaidArena } from "../../apps/server/src/raid.js";
import { createRaidArena } from "../../apps/server/src/raid-bosses.js";
import {
  clearStart,
  spaceRings,
} from "../../apps/server/src/snoozaku-ring-gaps.js";
import { createSpireArena } from "../../apps/server/src/spire.js";
import { RULES } from "../../packages/shared/src/index.js";
import { SOMNARA } from "../../packages/shared/src/raid-somnara.js";

const SPEED = SOMNARA.lullaby.speed,
  GAP = RULES.jumpCooldown + 0.3;
const ring = (x: number, startedAt: number, radius = 0) => ({
  x,
  y: 450,
  startedAt,
  radius,
});
const reaches = (r: { x: number; startedAt: number }, x: number) =>
  r.startedAt + Math.abs(x - r.x) / SPEED;

describe("Lullaby's rings leave everyone their jump", () => {
  it("a song's own rings, already apart, leave when they would have", () => {
    const rings = [0, 1, 2].map((i) => ring(800, 10 + i * GAP));
    spaceRings(rings, 10, [{ x: 500, y: 450 }], [-Infinity], SPEED, GAP);
    expect(rings.map((r) => r.startedAt)).toEqual([10, 10 + GAP, 10 + 2 * GAP]);
  });

  it("a second song from another pad waits until its rings can be jumped", () => {
    const listener = { x: 600, y: 450 },
      far = ring(1100, 8, 480),
      near = ring(700, 10);
    expect(Math.abs(reaches(far, 600) - reaches(near, 600))).toBeLessThan(GAP);
    spaceRings([far, near], 10, [listener], [-Infinity], SPEED, GAP);
    expect(far.startedAt).toBe(8);
    expect(
      Math.abs(reaches(far, 600) - reaches(near, 600)),
    ).toBeGreaterThanOrEqual(GAP - 1e-6);
  });

  it("counts the ring that has just passed", () => {
    expect(
      clearStart(ring(600, 10), [{ x: 600, y: 450 }], [[9.5]], SPEED, GAP),
    ).toBeCloseTo(9.5 + GAP, 6);
  });

  it("for a whole party, wherever each of them stands", () => {
    const party = [300, 700, 1200].map((x) => ({ x, y: 450 })),
      first = ring(500, 10, 1),
      second = ring(1100, 10.2);
    spaceRings(
      [first, second],
      10.1,
      party,
      party.map(() => -Infinity),
      SPEED,
      GAP,
    );
    for (const p of party)
      expect(
        Math.abs(reaches(first, p.x) - reaches(second, p.x)),
      ).toBeGreaterThanOrEqual(GAP - 1e-6);
  });

  /** When each of two rings, sung 1 s apart, reaches a raider of `a` who stands still. */
  const twoRings = (a: RaidArena) => {
    a.start();
    a.acknowledgeInstructions("p0");
    // (A raid offers its rites first.)
    for (let i = 0; i < 90 * RULES.tick && a.phase !== "playing"; i++)
      a.tick(1 / RULES.tick);
    expect(a.phase).toBe("playing");
    const [p] = a.players.filter((q) => !q.raidBoss),
      landed: number[] = [],
      room = a as unknown as { ringReached(q: unknown): void };
    const heard = room.ringReached.bind(a);
    room.ringReached = (q) => {
      landed.push(a.time);
      heard(q);
    };
    a.raid.dreamRings = [
      { id: 9001, x: 800, y: 450, radius: 0, startedAt: a.time },
      { id: 9002, x: 800, y: 450, radius: 0, startedAt: a.time + 1 },
    ];
    for (let i = 0; i < 12 * RULES.tick && landed.length < 2; i++) {
      Object.assign(p, { x: 700, y: 450, hp: p.maxHp ?? 100 });
      a.raid.warnings = [];
      a.tick(1 / RULES.tick);
    }
    expect(landed).toHaveLength(2);
    return landed[1] - landed[0];
  };
  const raid = () => {
    const a = createRaidArena("RINGS", "somnara");
    a.add("p0", "P0", "voltkit");
    return a;
  };

  it("in the Spire's own fight, a thrash between two rings waits for the jump", () => {
    const a = createSpireArena("RINGS", 4);
    a.add("p0", "P0", "voltkit");
    a.configureSpire({ startFloor: 40, ceiling: 40 });
    expect(twoRings(a)).toBeGreaterThanOrEqual(RULES.jumpCooldown);
  });

  it("in the raid too", () => {
    expect(twoRings(raid())).toBeGreaterThanOrEqual(RULES.jumpCooldown);
  });

  it("but a story's stage keeps the rhythm it was tuned with", () => {
    const a = raid();
    a.partyRule = {
      people: 1,
      selfRevive: true,
      health: 1,
      rites: false,
      rolls: false,
      companions: [],
    };
    expect(twoRings(a)).toBeCloseTo(1, 1);
  });
});
