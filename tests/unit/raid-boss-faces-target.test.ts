/**
 * A raid boss is shown facing the raider its latest attack went for. Its
 * input is blank, and a blank input aims at the court's middle: a boss below
 * the middle stood with its back to the raiders in front of it.
 */
import { describe, expect, it } from "vitest";
import type { Fighter } from "@arena/shared";
import { RAID_BOSSES, type RaidBossId } from "../../packages/shared/src/raid";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import type { RaidArena } from "../../apps/server/src/raid";
import {
  faceTarget,
  type BossFacings,
} from "../../apps/server/src/raid-boss-facing";

type Inner = RaidArena & {
  nextAttack: number;
  lastTargetId: string | undefined;
};
type Point = { x: number; y: number };
const DT = 1 / 30;
const MIDDLE = { x: 800, y: 450 };

const way = (from: Point, to: Point) =>
  Math.atan2(to.y - from.y, to.x - from.x);
const between = (a: number, b: number) =>
  Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const bossesOf = (a: RaidArena) => a.players.filter((p) => p.raidBoss);
/** The angle a raider's screen is sent. */
const shown = (a: RaidArena, boss: Fighter) =>
  a.snapshot().players.find((p) => p.id === boss.id)!.angle;

/** Two raiders and the boss, fighting, with no attack on the way. */
function raid(boss: RaidBossId, variant?: "ascendant") {
  const a = createRaidArena("FACE", boss, { variant }) as Inner;
  a.add("lumoth", "Lumoth", "lumoth");
  a.add("voltkit", "Voltkit", "voltkit");
  a.configure();
  a.start();
  a.phase = "playing";
  a.deadline = a.time + 600;
  a.nextAttack = Infinity;
  return a;
}
/** Ticks with everyone held where `places` puts them, and nobody hurt. */
function hold(a: Inner, seconds: number, places: Record<string, Point>) {
  for (let t = 0; t < seconds; t += DT) {
    for (const p of a.players) {
      const at = places[p.id] ?? (p.raidBoss ? places.boss : undefined);
      if (at) Object.assign(p, { ...at, vx: 0, vy: 0 });
      if (!p.raidBoss) p.hp = 100;
    }
    a.tick(DT);
  }
}

describe.each(Object.keys(RAID_BOSSES) as RaidBossId[])("%s", (id) => {
  it.each([
    ["usual", undefined],
    ["Ascendant", "ascendant"],
  ] as const)(
    "faces its target from below and above the middle (%s)",
    (_name, variant) => {
      for (const side of [1, -1]) {
        const a = raid(id, variant);
        const boss = { x: 800, y: 450 + side * 130 },
          target = { x: 860, y: 450 + side * 330 },
          other = { x: 300, y: 450 };
        a.lastTargetId = "lumoth";
        hold(a, 0.6, { boss, lumoth: target, voltkit: other });
        const all = bossesOf(a);
        expect(all.length).toBeGreaterThan(0);
        for (const b of all) {
          expect(between(shown(a, b), way(boss, target))).toBeLessThan(0.35);
          expect(Math.sign(Math.sin(shown(a, b)))).toBe(side);
        }
      }
    },
  );

  it("turns to the raider its own attack goes for", () => {
    const a = raid(id),
      boss = { x: 800, y: 580 },
      places = {
        boss,
        lumoth: { x: 700, y: 800 },
        voltkit: { x: 900, y: 800 },
      };
    // (The fight's first tick sets when the first attack comes.)
    hold(a, DT, places);
    a.nextAttack = 0;
    hold(a, DT, places);
    expect(a.lastTargetId).toBeDefined();
    a.nextAttack = Infinity;
    a.raid.warnings = [];
    hold(a, 0.6, places);
    for (const b of bossesOf(a))
      expect(Math.sin(shown(a, b)), "its face, not its back").toBeGreaterThan(
        0.5,
      );
  });
});

describe("a boss's facing", () => {
  const boss = { x: 800, y: 600 },
    lumoth = { x: 800, y: 800 },
    voltkit = { x: 800, y: 200 };

  it("keeps its last way with nobody to face", () => {
    const a = raid("somnara");
    a.lastTargetId = "lumoth";
    hold(a, 0.6, { boss, lumoth, voltkit });
    const was = shown(a, bossesOf(a)[0]);
    a.lastTargetId = undefined;
    hold(a, 0.6, { boss, lumoth: voltkit, voltkit });
    expect(shown(a, bossesOf(a)[0])).toBe(was);
    expect(Math.sin(was)).toBeGreaterThan(0.9);
  });

  it("follows nobody while it is staggered", () => {
    const a = raid("somnara");
    a.lastTargetId = "lumoth";
    hold(a, 0.6, { boss, lumoth, voltkit });
    a.raid.staggerUntil = a.time + 5;
    hold(a, 0.6, { boss, lumoth: voltkit, voltkit });
    expect(Math.sin(shown(a, bossesOf(a)[0]))).toBeGreaterThan(0.9);
  });

  it("turns over a few ticks, never in one", () => {
    const facings: BossFacings = {},
      b = { id: "b", ...boss, angle: Math.PI / 2 } as Fighter,
      seen: number[] = [Math.PI / 2];
    while (between(seen.at(-1)!, way(boss, voltkit)) > 0.31) {
      faceTarget(facings, b, voltkit, DT);
      seen.push(facings.b);
      expect(seen.length).toBeLessThan(60);
    }
    expect(seen.length).toBeGreaterThan(5);
    expect(seen.length).toBeLessThan(12);
    for (let i = 1; i < seen.length; i++)
      expect(between(seen[i], seen[i - 1])).toBeLessThan(0.5);
  });

  it("lets its target dodge a step to and fro without turning after it", () => {
    const facings: BossFacings = { b: Math.PI / 4 },
      b = { id: "b", ...boss, angle: 0 } as Fighter;
    for (let i = 0; i < 40; i++) {
      const at = { x: boss.x + 160 + (i % 2) * 40, y: boss.y + 180 };
      faceTarget(facings, b, at, DT);
      expect(facings.b).toBe(Math.PI / 4);
    }
  });

  it("doesn't spin after a target underfoot", () => {
    const facings: BossFacings = {},
      b = { id: "b", ...boss, angle: 0 } as Fighter;
    for (let i = 0; i < 40; i++) {
      const at = { x: boss.x + Math.cos(i) * 40, y: boss.y + Math.sin(i) * 40 };
      faceTarget(facings, b, at, DT);
      expect(facings.b).toBe(0);
    }
  });

  it("is stunned by Eyespot Flash for looking at Lumoth as it is shown", () => {
    // Its own angle points at the middle, on this side of it or behind it:
    // only the way it is shown to face counts.
    const stagger = (lumoth: Point, target: "lumoth" | "voltkit") => {
      const a = raid("somnara");
      a.lastTargetId = target;
      const away = { x: 2 * boss.x - lumoth.x, y: 2 * boss.y - lumoth.y };
      hold(a, 0.6, { boss, lumoth, voltkit: away });
      const [b] = bossesOf(a),
        me = a.players.find((p) => p.id === "lumoth")!;
      expect(b.angle).toBeCloseTo(way(boss, MIDDLE), 2);
      const before = a.raid.stagger,
        flash = a.kit(me).skills.find((s) => s.kind === "gaze")!;
      a.cast(me, flash);
      return a.raid.stagger - before;
    };
    for (const lumoth of [
      { x: 800, y: 450 },
      { x: 800, y: 750 },
    ]) {
      expect(stagger(lumoth, "lumoth")).toBeGreaterThan(3);
      const looksAway = stagger(lumoth, "voltkit");
      expect(looksAway).toBeGreaterThan(0);
      expect(looksAway).toBeLessThan(3);
    }
  });
});
