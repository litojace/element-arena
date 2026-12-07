import { describe, expect, it } from "vitest";
import { gaitPose, GAIT_RATE } from "../../apps/client/src/plaza/plaza-gait";
import { CALM_SIZE } from "../../apps/client/src/plaza/plaza-emote-moves";
import { MIN_WIDTH } from "../../apps/client/src/animation/champion-moves";
import { UPRIGHT_PROP_ARM } from "../../apps/client/src/animation/rig";

const VIEWS = ["down", "left", "up"] as const;
const times = Array.from({ length: 80 }, (_, i) => i / 60);
const base = { phase: 0, ground: 1, id: "voltkit" as const };

describe("Plaza gait (plaza-gait.ts)", () => {
  it("walking steps: each foot leaves the ground in turn, arms swing", () => {
    for (const view of VIEWS) {
      let left = 0,
        right = 0,
        arm = 0;
      for (const time of times) {
        const p = gaitPose({ ...base, time, walk: 1, view });
        expect(p.liftL * p.liftR, view).toBeLessThan(1e-9);
        left = Math.max(left, p.liftL);
        right = Math.max(right, p.liftR);
        arm = Math.max(arm, Math.abs(p.armL));
      }
      expect(left, view).toBeGreaterThan(1.5);
      expect(right, view).toBeGreaterThan(1.5);
      expect(arm, view).toBeGreaterThan(0.2);
    }
  });

  it("standing breathes gently: small, and the feet stay down", () => {
    for (const view of VIEWS)
      for (const time of times) {
        const p = gaitPose({ ...base, time: time * 5, walk: 0, view });
        expect(p.liftL + p.liftR).toBe(0);
        expect(Math.abs(p.sq)).toBeLessThan(0.02);
        expect(Math.abs(p.head)).toBeLessThan(0.05);
        expect(p.sx).toBeGreaterThanOrEqual(MIN_WIDTH);
      }
  });

  it("floating champions never step", () => {
    for (const view of VIEWS)
      for (const time of times) {
        const p = gaitPose({ ...base, id: "lumoth", time, walk: 1, view });
        expect(p.liftL + p.liftR).toBe(0);
      }
  });

  it("a prop paw stays in its prop's range in every view", () => {
    for (const id of ["astrabun", "tidefin"] as const) {
      const r = UPRIGHT_PROP_ARM[id]!;
      const prop = {
        front: r.front,
        swing: r.swing,
        side: r.side,
        sideSwing: r.sideSwing ?? r.swing,
      };
      for (const view of VIEWS)
        for (const walk of [0, 1])
          for (const time of times) {
            const p = gaitPose({ ...base, id, time, walk, view, prop });
            const [mid, range] =
              view === "left"
                ? [prop.side, prop.sideSwing]
                : [prop.front, prop.swing];
            expect(Math.abs(p.armR - mid)).toBeLessThanOrEqual(range + 1e-9);
          }
    }
  });

  it("Reduce motion: smaller steps, no lifts or lean, standing still but a breath", () => {
    for (const view of VIEWS) {
      for (const time of times) {
        const full = gaitPose({ ...base, time, walk: 1, view });
        const calm = gaitPose({ ...base, time, walk: 1, view, calm: true });
        expect(calm.liftL + calm.liftR + Math.abs(calm.tilt)).toBe(0);
        expect(Math.abs(calm.armL)).toBeCloseTo(
          Math.abs(full.armL) * CALM_SIZE,
          6,
        );
        const still = gaitPose({ ...base, time, walk: 0, view, calm: true });
        expect(still.armL + still.tail + still.ears + still.head).toBe(0);
      }
    }
  });

  it("moves smoothly: no joint jumps between frames at 30 fps", () => {
    for (const view of VIEWS) {
      let prev: ReturnType<typeof gaitPose> | null = null;
      for (let i = 0; i < 60; i++) {
        const p = { ...gaitPose({ ...base, time: i / 30, walk: 1, view }) };
        if (prev)
          for (const c of [
            "armL",
            "armR",
            "legL",
            "legR",
            "tail",
            "ears",
          ] as const)
            expect(Math.abs(p[c] - prev[c]), `${view} ${c}`).toBeLessThan(0.25);
        prev = p;
      }
    }
    expect(GAIT_RATE).toBe(12);
  });
});
