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
import { SPIRE_STAIRS } from "../../packages/shared/src/spire-court";
import { SHY_START as S } from "../../packages/shared/src/story/shy-start";
import { ShyStart } from "../../apps/server/src/story/shy/shy-start";

const DT = 1 / RULES.tick;
function scene() {
  const me = { vx: 0, vy: 0 } as Fighter,
    fawn = { vx: 0, vy: 0 } as Fighter;
  const shy = new ShyStart(fawn, me, 0);
  let now = 0;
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
    s.run(3);
    expect(s.shy.done).toBe(true);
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

  it("holds the first wave back no longer than eight seconds", () => {
    const s = scene();
    s.run(S.most - 0.1, 200);
    expect(s.shy.done).toBe(false);
    s.run(0.2, 200);
    expect(s.shy.done).toBe(true);
  });

  it("counts from the bell, not from the countdown before it", () => {
    const me = { vx: 0, vy: 0 } as Fighter,
      fawn = { vx: 0, vy: 0 } as Fighter;
    const shy = new ShyStart(fawn, me, 0);
    // The room first steps it 5 s after it was made.
    shy.step(0, 5);
    for (let t = DT; t < S.most - 0.1; t += DT) {
      me.vy = -200;
      shy.step(DT, 5 + t);
    }
    expect(shy.done).toBe(false);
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
