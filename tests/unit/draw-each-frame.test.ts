import { createRequire } from "node:module";
import { expect, it, vi } from "vitest";
import { drawEachFrame } from "../../apps/client/src/fx-kits";

/**
 * Phaser's own tweens, not a stand-in: what is tested is how they start. A
 * tween's first frame only starts it, without `onUpdate`.
 */
const require = createRequire(import.meta.url),
  NumberTweenBuilder = require("phaser/src/tweens/builders/NumberTweenBuilder");

/** A scene with one tween in it, stepped a frame at a time by hand. */
function steppedScene() {
  const running: { update(ms: number): boolean }[] = [],
    parent = { timeScale: 1 },
    loop = { frame: 0 };
  return {
    scene: {
      game: { loop },
      tweens: {
        addCounter: (config: object) =>
          running.push(NumberTweenBuilder(parent, config).reset()),
      },
    } as any,
    frame: (ms: number) => {
      loop.frame++;
      // As Phaser does: one added on the way is updated in the same frame.
      for (const tween of running) tween.update(ms);
    },
  };
}

it("draws on every frame, the one its tween starts on included", () => {
  const { scene, frame } = steppedScene(),
    draw = vi.fn(),
    done = vi.fn(),
    drawn: number[] = [];
  drawEachFrame(scene, 160, draw, done);
  expect(draw).toHaveBeenCalledTimes(1);
  for (let i = 0; i < 9; i++) {
    draw.mockClear();
    frame(20);
    drawn.push(draw.mock.calls.length);
  }
  expect(drawn).toEqual([1, 1, 1, 1, 1, 1, 1, 1, 1]);
  expect(draw).toHaveBeenLastCalledWith(1);
  expect(done).toHaveBeenCalledTimes(1);
});

it("draws once a frame where one effect hands over to the next", () => {
  const { scene, frame } = steppedScene(),
    next = vi.fn();
  let handedOver = false;
  drawEachFrame(scene, 160, (k) => {
    if (k < 0.5 || handedOver) return;
    handedOver = true;
    drawEachFrame(scene, 160, next);
  });
  const drawn: number[] = [];
  for (let i = 0; i < 9; i++) {
    next.mockClear();
    frame(20);
    drawn.push(next.mock.calls.length);
  }
  expect(Math.max(...drawn)).toBe(1);
  // From the hand-over on, no frame without it.
  expect(drawn.slice(drawn.indexOf(1))).not.toContain(0);
});
