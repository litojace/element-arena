import { afterEach, describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
  blankInput,
  blocked,
  useObstacles,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import { dashPath, legsOf } from "../../apps/client/src/battle/dash-path";

const landslide = CHARACTERS.wombolder.skills[ULT_SLOT];
type Pt = { x: number; y: number };

/** Where the server's Wombolder is, tick by tick, as it charges from `from`. */
function charge(from: Pt, angle: number): Pt[] {
  const arena = new Arena("PVP123", "duel");
  arena.add("w", "W", "wombolder");
  arena.add("d", "D", "voltkit");
  arena.start();
  arena.phase = "playing";
  arena.deadline = arena.time + RULES.roundSeconds;
  const [me, foe] = arena.players,
    been: Pt[] = [];
  Object.assign(me, from, { ult: 100 });
  for (let i = 0; i < 40; i++) {
    // Nobody in its way.
    Object.assign(foe, { x: -5000, y: -5000 });
    arena.submit(me, {
      ...blankInput(),
      seq: me.ack + 1,
      aimX: from.x + Math.cos(angle) * 2000,
      aimY: from.y + Math.sin(angle) * 2000,
      skill: i ? -1 : ULT_SLOT,
    });
    arena.tick();
    if (arena.time < me.dashUntil) been.push({ x: me.x, y: me.y });
  }
  return been;
}
/** How far `p` is from the nearest point of `path`. */
const offPath = (p: Pt, path: Pt[]) =>
  Math.min(
    ...path.slice(1).map((b, i) => {
      const a = path[i],
        [dx, dy] = [b.x - a.x, b.y - a.y],
        long = dx * dx + dy * dy || 1,
        k = ((p.x - a.x) * dx + (p.y - a.y) * dy) / long,
        t = Math.max(0, Math.min(1, k));
      return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
    }),
  );

describe("the way a dash goes", () => {
  afterEach(() => useObstacles([]));

  it("is the server's own, along every wall it meets", () => {
    let slid = 0;
    for (let x = 80; x < RULES.width; x += 210)
      for (let y = 80; y < RULES.height; y += 190)
        for (let turn = 0; turn < 8; turn++) {
          const angle = turn * (Math.PI / 4) + 0.12;
          if (blocked(x, y)) continue;
          const been = charge({ x, y }, angle),
            path = dashPath({ x, y }, angle, landslide),
            said = `from ${x}, ${y} at ${angle.toFixed(2)}`;
          expect(been.length, said).toBeGreaterThan(8);
          for (const p of been) expect(offPath(p, path), said).toBeLessThan(4);
          // It is drawn no further than the last of its run can take it.
          const end = path[path.length - 1],
            last = been[been.length - 1];
          expect(Math.hypot(end.x - last.x, end.y - last.y), said).toBeLessThan(
            (2 * landslide.speed) / RULES.tick,
          );
          if (path.length > 2) slid++;
        }
    // The court's walls and stones did bend some of them.
    expect(slid).toBeGreaterThan(50);
  });

  it("is one straight line in the open", () => {
    useObstacles([]);
    const path = dashPath({ x: 300, y: 450 }, 0, landslide);
    expect(path).toHaveLength(2);
    expect(path[1].x).toBeCloseTo(300 + landslide.range);
  });

  it("goes nowhere against a wall, and bounces where it may", () => {
    useObstacles([]);
    const stuck = dashPath({ x: RULES.radius, y: 450 }, Math.PI, landslide);
    expect(stuck[stuck.length - 1].x).toBeCloseTo(RULES.radius);
    const roll = CHARACTERS.terradon.skills.find((k) => k.ricochet)!,
      legs = legsOf(dashPath({ x: 300, y: 120 }, -Math.PI / 2, roll));
    expect(legs.map((l) => Math.sign(Math.sin(l.angle)))).toEqual([-1, 1]);
  });
});
