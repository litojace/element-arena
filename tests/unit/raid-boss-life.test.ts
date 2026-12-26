import { describe, expect, it } from "vitest";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { BossLife } from "../../apps/client/src/raid-boss-life";
import { useBossSkills } from "../../apps/client/src/boss-skills/switch";
import type { RaidBossId } from "../../packages/shared/src/raid";
const setup = (id: RaidBossId = "grumblecrag") => {
  const a = createRaidArena("ART", id);
  a.add("hero", "Hero");
  a.start();
  a.phase = "playing";
  a.raid.gilded = false;
  return { a, state: a.snapshot(), boss: a.boss()! };
};
describe("cosmetic boss clock", () => {
  it("is continuous across snapshots and phases, caps catch-up and resets on retry", () => {
    const { state, boss } = setup();
    const life = new BossLife();
    expect(life.sample(state, boss, 100, false).time).toBe(0);
    expect(life.sample(state, boss, 100.04, false).time).toBeCloseTo(0.04);
    state.raid!.phase = 2;
    expect(life.sample(state, boss, 100.08, false).time).toBeCloseTo(0.08);
    expect(life.sample(state, boss, 1000, false).time).toBeCloseTo(0.13);
    state.raid!.result = "victory";
    life.sample(state, boss, 1000.02, false);
    state.raid!.result = null;
    expect(life.sample(state, boss, 1000.04, false).time).toBe(0);
  });
  it.each([false, true])(
    "faces its lane from the wind-up until its grown trunk is back (reduced: %s)",
    (reduced) => {
      const { state, boss } = setup("somnara");
      useBossSkills("somnara", true);
      try {
        const life = new BossLife();
        state.raid!.warnings = [
          {
            id: 1,
            kind: "tail-splash",
            startedAt: 0,
            at: 1,
            x: boss.x,
            y: boss.y,
            tx: boss.x + 340,
            ty: boss.y,
            radius: 57.5,
          },
        ];
        let clock = 0;
        const at = (time: number) => {
          state.time = time;
          if (time > 1) state.raid!.warnings = [];
          // The server steers it away as soon as the lane is marked.
          boss.angle = Math.PI;
          return life.sample(state, boss, (clock += 1 / 30), reduced).angle;
        };
        at(0);
        for (let f = 1; f <= 30; f++)
          expect(Math.cos(at(f / 30)), `frame ${f}`).toBeGreaterThan(0.99);
        for (let f = 31; f <= 44; f++)
          expect(Math.cos(at(f / 30)), `frame ${f}`).toBeGreaterThan(0.99);
        for (let f = 45; f <= 56; f++) at(f / 30);
        expect(Math.cos(at(57 / 30))).toBeLessThan(-0.99);
      } finally {
        useBossSkills("somnara", true);
      }
    },
  );
  it("holds a casting pose through a pause and resumes without a leap", () => {
    const { state, boss } = setup();
    state.time = 0.7;
    state.raid!.warnings = [
      {
        id: 1,
        kind: "slam",
        startedAt: 0,
        at: 1,
        x: 800,
        y: 450,
        tx: 800,
        ty: 450,
        radius: 200,
      },
    ];
    const life = new BossLife();
    life.sample(state, boss, 0, false);
    const before = life.sample(state, boss, 0.04, false);
    state.phase = "paused";
    expect(life.sample(state, boss, 30, false)).toEqual(before);
    state.phase = "playing";
    expect(life.sample(state, boss, 30.02, false).time).toBeCloseTo(0.06);
  });
  it("rocks at each hit, settles in a quarter second and starts a new run unhurt", () => {
    const { state, boss } = setup();
    const life = new BossLife();
    let clock = 0;
    const hurt = () => life.sample(state, boss, (clock += 0.04), false).hurt;
    expect(hurt()).toBe(0);
    boss.hp -= 5;
    expect(hurt()).toBe(1);
    expect(hurt()).toBeCloseTo(1 - 0.04 / 0.24);
    for (let i = 0; i < 6; i++) hurt();
    expect(hurt()).toBe(0);
    boss.hp -= 5;
    state.raid!.seed++;
    expect(hurt()).toBe(0);
  });
  it("uses only the relevant live telegraph and preserves the snapshot", () => {
    const { state, boss } = setup("storm-twins");
    state.time = 0.75;
    const base = {
      x: 800,
      y: 450,
      tx: 800,
      ty: 450,
      radius: 200,
      kind: "slam" as const,
      startedAt: 0,
      at: 1,
    };
    state.raid!.warnings = [
      { ...base, id: 1, casterId: "other-twin" },
      { ...base, id: 2, startedAt: 2, at: 3 },
      { ...base, id: 3, at: 0.5 },
    ];
    const life = new BossLife();
    expect(life.sample(state, boss, 0, false).windup).toBe(0);
    state.raid!.warnings.push({ ...base, id: 4, casterId: boss.id });
    const original = JSON.stringify(state);
    expect(life.sample(state, boss, 0.03, false).windup).toBe(0.75);
    expect(JSON.stringify(state)).toBe(original);
  });
  it("smooths gaze without spinning, blinks briefly, and supplies a static reduced-motion pose", () => {
    const { state, boss } = setup();
    const life = new BossLife();
    boss.angle = 0;
    life.sample(state, boss, 0, false);
    boss.angle = Math.PI;
    const turn = life.sample(state, boss, 0.02, false);
    expect(turn.lookX).toBeGreaterThan(-1);
    expect(turn.lookX).toBeLessThan(1);
    let blinkFrames = 0;
    for (let n = 1; n < 800; n++) {
      const p = life.sample(state, boss, n * 0.02, false);
      expect(p.blink).toBeGreaterThanOrEqual(0);
      expect(p.blink).toBeLessThanOrEqual(1);
      if (p.blink > 0) blinkFrames++;
    }
    expect(blinkFrames).toBeGreaterThan(0);
    expect(blinkFrames).toBeLessThan(70);
    const calm = life.sample(state, boss, 20, true);
    expect(calm).toMatchObject({
      time: 0,
      breath: 0,
      sway: 0,
      blink: 0,
      move: 0,
    });
    expect(life.sample(state, boss, 30, true)).toEqual(calm);
  });
});
