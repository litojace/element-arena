// The first seconds of "Shh" (docs/story/finale.md, section 7): Fawnfare
// backs away as fast as you come, its light going down with your steps, and
// comes to you once you have held still for a second.
import { beforeEach, describe, expect, it } from "vitest";
import {
  RULES,
  blocked,
  move,
  useObstacles,
  type Fighter,
} from "../../packages/shared/src/index";
import {
  SPIRE_COURT_LAYOUTS,
  SPIRE_STAIRS,
} from "../../packages/shared/src/spire-court";
import { SHY_START as S } from "../../packages/shared/src/story/shy-start";
import { ShyStart } from "../../apps/server/src/story/shy/shy-start";
import { BesideWalk } from "../../apps/server/src/story/walk-beside";

const DT = 1 / RULES.tick;
const body = () =>
  ({ vx: 0, vy: 0, basicAt: 0, cooldowns: [0, 0, 0, 0], ult: 50 }) as Fighter;
function scene() {
  const me = body(),
    fawn = body();
  const shy = new ShyStart(fawn, me, 0);
  let now = 0;
  shy.step(0, now);
  const apart = () => Math.hypot(me.x - fawn.x, me.y - fawn.y);
  /** Walk at `speed` towards it (or away, under 0) for `seconds`. */
  const run = (seconds: number, speed = 0, each?: () => void) => {
    for (let t = 0; t < seconds - 1e-6; t += DT) {
      const d = apart();
      me.vx = ((fawn.x - me.x) / d) * speed;
      me.vy = ((fawn.y - me.y) / d) * speed;
      move(me, me.vx * DT, me.vy * DT);
      now += DT;
      shy.step(DT, now);
      each?.();
    }
  };
  return { me, fawn, shy, run, apart, view: () => shy.snapshot().shy };
}

/** Hold still until it does this. */
function until(s: ReturnType<typeof scene>, step: string) {
  for (let i = 0; i < 400 && s.view().step !== step; i++) s.run(DT);
  expect(s.view().step).toBe(step);
}

// The Spire's open floor: only the stairs are solid.
beforeEach(() => useObstacles([SPIRE_STAIRS]));

describe("Fawnfare in the first seconds of Shh", () => {
  it("backs away at your own speed, and its light goes down", () => {
    const s = scene();
    const start = s.apart();
    let light = s.view().light;
    s.run(1, 250, () => {
      expect(s.view().light).toBeLessThanOrEqual(light);
      light = s.view().light;
    });
    expect(s.view().step).toBe("back");
    expect(s.apart()).toBeCloseTo(start, 0);
    expect(s.fawn.y).toBeLessThan(S.start.y - 100);
    expect(light).toBeLessThan(0.5);
  });

  it("looks up after a second of stillness and comes to your heel", () => {
    const s = scene();
    s.run(0.6, 250);
    s.run(S.wait - 0.1);
    expect(s.view().step).toBe("hush");
    s.run(0.2);
    expect(s.view().step).toBe("peek");
    s.run(S.peek);
    expect(s.view().step).toBe("come");
    until(s, "look");
    expect(Math.abs(s.apart() - S.heel)).toBeLessThan(1);
    // At your side, not behind your back.
    expect(Math.abs(s.fawn.y - s.me.y)).toBeLessThan(1);
    expect(s.view().light).toBe(1);
  });

  it("is scared off again by a step at it, not by one away", () => {
    const s = scene();
    s.run(S.wait + S.peek + 0.3);
    expect(s.view().step).toBe("come");
    s.run(0.3, -200);
    expect(s.view().step).toBe("come");
    s.run(0.2, 200);
    expect(s.view().step).toBe("back");
  });

  it("looks at you a second, then waits for the camera to be back out", () => {
    const s = scene();
    until(s, "look");
    s.run(S.look - 0.05);
    expect(s.view().step).toBe("look");
    s.run(0.1);
    expect(s.view().step).toBe("heel");
    s.run(S.out - 0.1);
    expect(s.shy.done).toBe(false);
    s.run(0.1);
    expect(s.shy.done).toBe(true);
    expect(s.view().step).toBe("heel");
  });

  it("goes with you when you walk off meanwhile", () => {
    const s = scene();
    until(s, "heel");
    const steps = new Set<string>();
    s.run(S.out + 0.1, -250, () => steps.add(s.view().step));
    expect([...steps]).toContain("follow");
    expect(s.apart()).toBeLessThan(S.heel * 2.5);
  });

  it("comes after eight seconds, whatever you do", () => {
    const s = scene();
    s.run(S.most - 0.1, 200);
    expect(["back", "hush"]).toContain(s.view().step);
    s.run(0.2, 200);
    expect(s.view().step).toBe("come");
    // Even to someone who runs from it.
    s.run(S.latest - S.most, -300);
    expect(["look", "heel", "follow"]).toContain(s.view().step);
  });

  it("hops back from a cast, a skill's or a basic attack's", () => {
    for (const cast of [
      (me: Fighter) => (me.basicAt += 0.5),
      (me: Fighter) => (me.cooldowns[1] = 6),
      (me: Fighter) => (me.ult = 0),
    ]) {
      const s = scene();
      s.run(S.wait + S.peek + 0.3);
      expect(s.view().step).toBe("come");
      const { light } = s.view(),
        apart = s.apart();
      cast(s.me);
      s.run(DT);
      expect(s.view().step).toBe("back");
      expect(s.view().light).toBeLessThan(light);
      s.run(S.hop.seconds);
      expect(s.view().step).toBe("hush");
      expect(s.apart() - apart).toBeGreaterThan(S.hop.back * 0.8);
      expect(s.apart() - apart).toBeLessThan(S.hop.back * 1.3);
      // Still again, and it comes all the same.
      until(s, "look");
    }
  });

  it("backs off from a dash at it, not from one away", () => {
    const at = scene();
    at.run(RULES.dashDuration, RULES.dashSpeed);
    expect(at.view().step).toBe("back");
    const away = scene();
    away.run(RULES.dashDuration, -RULES.dashSpeed);
    expect(away.view().step).toBe("hush");
  });

  it("counts from the bell, not from the countdown before it", () => {
    const me = body(),
      fawn = body();
    const shy = new ShyStart(fawn, me, 0);
    // The room first steps it 5 s after it was made, that time its step.
    shy.step(5, 5);
    shy.step(DT, 5 + DT);
    expect(shy.snapshot().shy.step).toBe("hush");
    for (let t = DT; t < S.most - 0.1; t += DT) {
      me.vy = -200;
      shy.step(DT, 5 + t);
    }
    expect(shy.done).toBe(false);
  });

  it("reaches you wherever you both are, on every court of the Spire", () => {
    for (const layout of Object.values(SPIRE_COURT_LAYOUTS)) {
      useObstacles([SPIRE_STAIRS, ...layout.blocks]);
      const spots: { x: number; y: number }[] = [];
      // Every place on the stage's own court; the others a little coarser.
      const every = layout.id === "gates" ? 1 : 1.6;
      for (let x = 60; x < RULES.width; x += 185 * every)
        for (let y = 60; y < RULES.height; y += 130 * every)
          if (!blocked(x, y)) spots.push({ x, y });
      for (const from of spots)
        for (const to of spots) {
          const s = scene();
          Object.assign(s.fawn, from);
          Object.assign(s.me, to);
          // Not just taken as come at `latest`: it walks there.
          for (let t = 0; t < S.latest - 0.1; t += DT * 4) {
            s.run(DT * 4);
            if (s.view().step === "look") break;
          }
          const where = `${layout.id} ${from.x},${from.y} → ${to.x},${to.y}`;
          expect(s.view().step, where).toBe("look");
          expect(blocked(s.fawn.x, s.fawn.y), where).toBe(false);
          expect(s.apart(), where).toBeLessThan(S.heel + 12);
        }
    }
  }, 60_000);

  it("stands clear of the standing stones, tail and all", () => {
    const gates = SPIRE_COURT_LAYOUTS.gates.blocks;
    // Where the walk up from the start ends, and right beside a stone.
    for (const x of [S.start.x, 900]) {
      useObstacles([SPIRE_STAIRS, ...gates]);
      const s = scene();
      Object.assign(s.me, { x, y: 440 });
      Object.assign(s.fawn, { x, y: 250 });
      until(s, "look");
      // Its back half reaches this far out behind it.
      expect(blocked(s.fawn.x, s.fawn.y, 46), `you at ${x}`).toBe(false);
      expect(Math.abs(s.apart() - S.heel)).toBeLessThan(1);
    }
  });

  it("keeps to one side where neither has room", () => {
    // A lane it can't stand beside you in, on either side.
    useObstacles([
      { x: 700, y: 0, w: 60, h: RULES.height },
      { x: 880, y: 0, w: 60, h: RULES.height },
    ]);
    const walk = new BesideWalk(S.heel),
      at = { x: 820, y: 300 };
    let turns = 0,
      was = 0;
    for (let i = 0; i < 60; i++) {
      const x = at.x;
      walk.step(at, { x: 820, y: 500 }, 5);
      const way = Math.sign(Math.round((at.x - x) * 10));
      if (way && was && way !== was) turns++;
      if (way) was = way;
    }
    expect(turns).toBe(0);
  });

  it("never backs into a wall, cornered or not", () => {
    const s = scene();
    s.run(S.most, 320, () =>
      expect(blocked(s.fawn.x, s.fawn.y), `${s.fawn.x},${s.fawn.y}`).toBe(
        false,
      ),
    );
  });
});
