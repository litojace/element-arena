import { describe, expect, it } from "vitest";
import {
  newWalker,
  walkOn,
  type GaitSpec,
} from "../../apps/client/src/hub-art/animals/gait";

const TROT: GaitSpec = {
  home: [
    [-11, -2],
    [14, -2],
    [-15, 0],
    [10, 0],
  ],
  beat: [0, 0.5, 0.52, 0.02],
  stride: 34,
  swing: 0.5,
  lift: 4,
};
const SCALE = 0.8,
  SPEED = 120;

/** Walk for `seconds`, with frames this long; how far a foot on the ground
 *  ever moves over it from one frame to the next, and how far a foot is
 *  ever left from its place. */
function walk(frame: (i: number) => number, face: number, seconds = 3) {
  const w = newWalker();
  let slid = 0,
    left = 0,
    x = 0,
    before: { x: number; down: boolean }[] = [];
  for (let t = 10, i = 0; t < 10 + seconds; i++) {
    walkOn(w, TROT, t, x, 0, face, SCALE);
    const feet = w.feet.map((f) => ({
      x: x + f.x * face * SCALE,
      down: !f.step,
    }));
    feet.forEach((f, k) => {
      if (f.down && before[k]?.down)
        slid = Math.max(slid, Math.abs(f.x - before[k].x));
      left = Math.max(left, Math.abs(w.feet[k].x - TROT.home[k][0]));
    });
    before = feet;
    const dt = frame(i);
    t += dt;
    x += face * SPEED * dt;
  }
  return { slid, left };
}

describe("a Plaza animal's feet", () => {
  it.each([
    ["60 frames a second", () => 1 / 60],
    ["30 frames a second", () => 1 / 30],
    ["uneven frames", (i: number) => [1 / 60, 1 / 20, 1 / 45][i % 3]],
  ])("never slide while they stand, at %s", (_name, frame) => {
    for (const face of [1, -1]) {
      const { slid, left } = walk(frame, face);
      expect(slid).toBeLessThan(0.01);
      // Nor is a leg left behind: within a stride's reach of its place.
      expect(left).toBeLessThan(TROT.stride * 0.62);
    }
  });

  it("come back under it, one step at a time, when it stops", () => {
    const w = newWalker();
    let t = 0,
      x = 0;
    for (; t < 1.1; t += 1 / 60, x += SPEED / 60)
      walkOn(w, TROT, t, x, 0, 1, SCALE);
    for (; t < 2.4; t += 1 / 60) walkOn(w, TROT, t, x, 0, 1, SCALE);
    w.feet.forEach((f, i) => {
      expect(Math.abs(f.x - TROT.home[i][0])).toBeLessThan(0.8);
      expect(f.up).toBe(0);
    });
  });

  it("start afresh after a gap or a jump, never dragged across it", () => {
    const w = newWalker();
    walkOn(w, TROT, 0, 0, 0, 1, SCALE);
    expect(walkOn(w, TROT, 0.02, 500, 0, 1, SCALE)).toBe(0);
    expect(w.feet.map((f) => f.x)).toEqual(TROT.home.map(([hx]) => hx));
  });
});
