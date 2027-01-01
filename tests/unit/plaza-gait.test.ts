import { describe, expect, it } from "vitest";
import {
  gaitPose,
  type GaitInput,
} from "../../apps/client/src/plaza/plaza-gait";
import { walkedFor } from "../../apps/client/src/plaza/plaza-steps";
import { PLAZA_RIG_PX } from "../../apps/client/src/plaza/plaza-cosmetics";
import { CALM_SIZE } from "../../apps/client/src/plaza/plaza-emote-moves";
import { MIN_WIDTH } from "../../apps/client/src/animation/champion-moves";
import { UPRIGHT_PROP_ARM } from "../../apps/client/src/animation/rig";

const VIEWS = ["down", "left", "up"] as const;
const times = Array.from({ length: 80 }, (_, i) => i / 60);
const base = { phase: 0, ground: 1, face: -1, id: "voltkit" as const };
/** How fast a Plaza body goes at a walk (px a second). */
const SPEED = 60;
type View = (typeof VIEWS)[number];
/** Somebody's pose at later and later times, walking at SPEED from 0 s on. */
const walking = (more: Partial<GaitInput> & { view: View }) => {
  const o = { ...base, ...more },
    steps = walkedFor(o.id, o.view, o.face, SPEED);
  return (time: number) => gaitPose({ ...o, time, stride: steps(time) });
};

describe("Plaza gait (plaza-gait.ts)", () => {
  it("walking steps: each foot leaves the ground in turn, arms swing", () => {
    for (const view of VIEWS) {
      let left = 0,
        right = 0,
        arm = 0;
      const pose = walking({ view });
      for (const time of times) {
        const p = pose(time);
        left = Math.max(left, p.liftL);
        right = Math.max(right, p.liftR);
        arm = Math.max(arm, Math.abs(p.armL));
      }
      expect(left, view).toBeGreaterThan(1.5);
      expect(right, view).toBeGreaterThan(1.5);
      expect(arm, view).toBeGreaterThan(0.12);
    }
  });

  it("standing breathes gently: small, and the feet stay down", () => {
    for (const view of VIEWS)
      for (const time of times) {
        const p = gaitPose({ ...base, time: time * 5, view });
        expect(p.liftL + p.liftR).toBe(0);
        expect(Math.abs(p.sq)).toBeLessThan(0.02);
        expect(Math.abs(p.head)).toBeLessThan(0.05);
        expect(p.sx).toBeGreaterThanOrEqual(MIN_WIDTH);
      }
  });

  it("floating champions never step", () => {
    for (const view of VIEWS) {
      const pose = walking({ id: "lumoth", view });
      for (const time of times) {
        const p = pose(time);
        expect(p.liftL + p.liftR).toBe(0);
      }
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
        for (const pose of [
          walking({ id, view, prop }),
          (time: number) => gaitPose({ ...base, id, time, view, prop }),
        ])
          for (const time of times) {
            const p = pose(time);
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
      const [atFull, atCalm] = [
        walking({ view }),
        walking({ view, calm: true }),
      ];
      for (const time of times) {
        // (Its breath, which Reduce motion keeps out of the arms, is over.)
        if (time < 0.8) continue;
        const [full, calm] = [atFull(time), atCalm(time)];
        expect(calm.liftL + calm.liftR + Math.abs(calm.tilt)).toBe(0);
        expect(Math.abs(calm.armL)).toBeCloseTo(
          Math.abs(full.armL) * CALM_SIZE,
          2,
        );
        const still = gaitPose({ ...base, time, view, calm: true });
        expect(still.armL + still.tail + still.head).toBe(0);
      }
    }
  });

  it("moves smoothly: no joint jumps between frames at 30 fps", () => {
    for (const view of VIEWS) {
      let prev: ReturnType<typeof gaitPose> | null = null;
      // (Sampled between its steps, so that each frame has as many of them.)
      const pose = walking({ view });
      for (let i = 0; i < 60; i++) {
        const p = { ...pose((i + 0.25) / 30) };
        if (prev)
          for (const c of [
            "armL",
            "armR",
            "legL",
            "legR",
            "tail",
            "head",
          ] as const)
            // (A foot swings from behind to ahead in a fifth of a second.)
            expect(Math.abs(p[c] - prev[c]), `${view} ${c}`).toBeLessThan(
              c.startsWith("leg") ? 0.36 : 0.25,
            );
        prev = p;
      }
    }
  });

  it("keeps a planted foot on the ground it was put down on", () => {
    for (const face of [-1, 1]) {
      const steps = walkedFor("voltkit", "left", face, SPEED);
      let was = structuredClone(steps(0.5)!);
      for (let time = 0.5 + 1 / 60; time < 2; time += 1 / 60) {
        const now = structuredClone(steps(time)!);
        // At a walk one foot is always on the ground.
        expect(now.feet.some(({ down }) => down)).toBe(true);
        now.feet.forEach((foot, i) => {
          if (!foot.down || !was.feet[i]!.down) return;
          const gone = ((SPEED / 60) * face) / PLAZA_RIG_PX;
          // Back under the body by what the body went on.
          expect(Math.abs(foot.x - was.feet[i]!.x + gone)).toBeLessThan(0.05);
        });
        was = now;
      }
    }
  });
});
