import { createRequire } from "node:module";
import { expect, it, vi } from "vitest";
import { drawEachFrame } from "../../apps/client/src/fx-kits";

/**
 * Phaser's own tweens, not a stand-in: what is tested is how they start. A
 * tween's first frame only starts it, without `onUpdate`.
 */
const require = createRequire(import.meta.url),
  NumberTweenBuilder = require("phaser/src/tweens/builders/NumberTweenBuilder"),
  TweenManager = require("phaser/src/tweens/TweenManager");

/** A scene with one tween in it, stepped a frame at a time by hand. */
function steppedScene() {
  const running: { update(ms: number): boolean }[] = [],
    parent = { timeScale: 1 };
  return {
    scene: {
      tweens: {
        addCounter: (config: object) =>
          running.push(NumberTweenBuilder(parent, config).reset()),
      },
    } as any,
    frame: (ms: number) => running.forEach((tween) => tween.update(ms)),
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

/** Phaser's own tween manager, and a scene with nothing else in it. */
function managedScene() {
  const tweens = new TweenManager({
    sys: { events: { once: () => undefined, on: () => undefined } },
  });
  tweens.getDelta = () => 20;
  return { tweens, scene: { tweens } as any };
}

it("draws once a frame when it begins inside another tween", () => {
  const { tweens, scene } = managedScene(),
    after = vi.fn(),
    drawn: number[] = [];
  // Ends on its third frame, and leaves something behind that fades.
  drawEachFrame(
    scene,
    40,
    () => undefined,
    () => drawEachFrame(scene, 60, after),
  );
  for (let i = 0; i < 7; i++) {
    after.mockClear();
    tweens.step();
    drawn.push(after.mock.calls.length);
  }
  expect(drawn).toEqual([0, 0, 1, 1, 1, 1, 0]);
});

it("draws at once when it begins between two frames, as the server's events do", () => {
  const { tweens, scene } = managedScene(),
    draw = vi.fn();
  // Phaser counts a frame up as its step ends: between two steps the count
  // is the next one's, so it can't say whether this frame was drawn yet.
  scene.game = { loop: { frame: 1 } };
  drawEachFrame(scene, 60, draw);
  expect(draw).toHaveBeenCalledTimes(1);
  // The engine has wiped its layers: the next step draws it again.
  tweens.step();
  expect(draw).toHaveBeenCalledTimes(2);
});
