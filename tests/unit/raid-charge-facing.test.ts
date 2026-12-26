/**
 * Cragmuff looks down its charge's lane while the lane is warned and while
 * it runs, wherever the lane points. It used to face the arena's middle
 * (its input is blank, and a blank input aims there), so a charge away from
 * the middle slid backwards.
 */
import { afterEach, expect, it, vi } from "vitest";
import type { Fighter } from "@arena/shared";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import type { RaidArena } from "../../apps/server/src/raid";

type Inner = RaidArena & {
  startAttack(kind: "charge", target: Fighter): void;
  nextAttack: number;
};
const DT = 1 / 30;

afterEach(() => vi.restoreAllMocks());

/** How far (radians) its facing is from the way the lane points. */
const off = (
  boss: Fighter,
  lane: { x: number; y: number; tx: number; ty: number },
) => {
  const want = Math.atan2(lane.ty - lane.y, lane.tx - lane.x);
  const d = Math.abs(boss.angle - want) % (2 * Math.PI);
  return Math.min(d, 2 * Math.PI - d);
};

it("faces down a charge lane that runs away from the arena's middle", () => {
  const a = createRaidArena("FACE", "grumblecrag") as Inner;
  ["voltkit", "terradon"].forEach((c, i) =>
    a.add("p" + i, "P" + i, c as never),
  );
  a.configure(1);
  a.start();
  a.phase = "playing";
  a.deadline = a.time + 600;
  const boss = a.players.find((p) => p.raidBoss)!;
  const [target, other] = a.heroes();
  // The boss right of the middle, its target further right and down: the
  // lane points away from the middle, towards the bottom-right wall.
  Object.assign(boss, { x: 1150, y: 450 });
  Object.assign(target, { x: 1380, y: 760, vx: 0, vy: 0 });
  Object.assign(other, { x: 300, y: 200, vx: 0, vy: 0 });
  a.nextAttack = Infinity;
  a.startAttack("charge", target);
  const lane = a.raid.warnings.find((w) => w.kind === "charge")!;
  expect(lane).toBeDefined();
  let warned = 0,
    ran = 0;
  for (let i = 0; i < 120; i++) {
    const from = { x: boss.x, y: boss.y };
    a.nextAttack = Infinity;
    a.tick(DT);
    const moved = Math.hypot(boss.x - from.x, boss.y - from.y);
    if (a.raid.warnings.includes(lane)) {
      expect(off(boss, lane)).toBeLessThan(0.2);
      warned++;
    } else if (moved > 1) {
      // Running: it faces the way it goes.
      const way = { x: from.x, y: from.y, tx: boss.x, ty: boss.y };
      expect(off(boss, way)).toBeLessThan(0.2);
      ran++;
    }
  }
  expect(warned).toBeGreaterThan(10);
  expect(ran).toBeGreaterThan(3);
});
