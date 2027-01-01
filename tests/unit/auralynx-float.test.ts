import { describe, expect, it, vi } from "vitest";
import type {
  AnimationPose,
  AnimationState,
} from "../../apps/client/src/animation/controller";
import { AuralynxFloat } from "../../apps/client/src/animation/auralynx-float";
import { framesOf, watchRigs } from "../../scripts/walk-clip/feet";
import { fakeRig } from "./fake-rig";

/**
 * Auralynx floats up as it meditates, standing still. It used to drop from
 * there in one frame, 6.5 rig units (a champion is about 75 tall), whatever
 * it did next: each step it set off with began with a jolt.
 */
vi.mock("phaser", () => ({ default: {} }));
watchRigs();

const FPS = 60;
const STANDING: AnimationPose = {
  hp: 100,
  speed: 0,
  angle: Math.PI / 2,
  dash: false,
  jump: false,
};
/** How far the body moves up or down in each frame: it stands till it floats,
 *  does `next` for a second, and stands till it floats again. */
function heightSteps(next: Partial<AnimationPose>, move?: AnimationState) {
  const { rig } = fakeRig("auralynx");
  let now = 5000;
  const draw = (seconds: number, pose: Partial<AnimationPose>) => {
    for (let f = 0; f < seconds * FPS; f++)
      rig.render({ ...STANDING, ...pose }, 0, 0, (now += 1000 / FPS), 1, false);
  };
  draw(3, {});
  if (move) rig.controller.trigger(move, now, 300);
  draw(1, next);
  draw(3, {});
  const heights = framesOf(rig).map((f) => f.root);
  return heights.slice(1).map((y, i) => Math.abs(y - heights[i]));
}

describe("Auralynx's float", () => {
  const LEAVES: [string, Partial<AnimationPose>, AnimationState?][] = [
    ["walks", { speed: 50 }],
    ["runs", { speed: 260 }],
    ["gathers its ultimate", { charging: true }],
    ["is hit", {}, "hurt"],
    ["blinks", {}, "blink"],
    ["casts", {}, "skill0"],
    ["lets its ultimate go", {}, "skill3"],
  ];
  it.each(LEAVES)("never jumps as it %s", (_, next, move) => {
    expect(Math.max(...heightSteps(next, move))).toBeLessThan(1.4);
  });

  it("is all the way up when a still of it meditating is drawn", () => {
    expect(new AuralynxFloat().step(9000, { idle: 3 }).meditates).toBe(1);
  });

  it("is not up in a scene that plays again from the start", () => {
    const float = new AuralynxFloat();
    float.step(9000, { idle: 3 });
    expect(float.step(1000, { idle: 0 }).lift).toBe(0);
  });

  it("is down a fifth of a second after it let go", () => {
    const float = new AuralynxFloat();
    float.step(9000, { idle: 3 });
    expect(float.step(9100, {}).meditates).toBeCloseTo(0.5);
    expect(float.step(9200, {}).lift).toBe(0);
  });
});
