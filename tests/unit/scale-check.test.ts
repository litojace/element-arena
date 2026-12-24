import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  SCALE_CHECK_MS,
  checkScaleAfterLayout,
} from "../../apps/client/src/battle/scale-check";

let layouts: (() => void)[];
vi.mock("../../apps/client/src/after-layout", () => ({
  afterLayout: (run: () => void) => layouts.push(run),
}));
const layout = () => layouts.splice(0).forEach((run) => run());

beforeEach(() => {
  layouts = [];
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

function fakeGame() {
  let destroy = () => {};
  const scale = {
    resizeInterval: 500,
    dirty: false,
    measured: 0,
    // As Phaser's own: it measures when it is dirty or its time has come.
    since: 0,
    step(_time: number, delta: number) {
      scale.since += delta;
      if (!scale.dirty && scale.since <= scale.resizeInterval) return;
      scale.measured++;
      scale.dirty = false;
      scale.since = 0;
    },
  };
  return {
    scale,
    events: { once: (_: "destroy", run: () => void) => (destroy = run) },
    destroy: () => destroy(),
  };
}

it("measures the canvas after a layout, never in a frame by itself", () => {
  const game = fakeGame();
  checkScaleAfterLayout(game);
  for (let frame = 0; frame < 120; frame++) game.scale.step(0, 1000 / 60);
  expect(game.scale.measured).toBe(0);
  vi.advanceTimersByTime(SCALE_CHECK_MS);
  expect(game.scale.measured).toBe(0);
  layout();
  expect(game.scale.measured).toBe(1);
  // A resized window: Phaser marks it, and looks in the next frame.
  game.scale.dirty = true;
  game.scale.step(0, 16);
  expect(game.scale.measured).toBe(2);
});
it("stops with its game, a check already asked for too", () => {
  const game = fakeGame();
  checkScaleAfterLayout(game);
  vi.advanceTimersByTime(SCALE_CHECK_MS);
  game.destroy();
  layout();
  vi.advanceTimersByTime(SCALE_CHECK_MS * 4);
  layout();
  expect(game.scale.measured).toBe(0);
});
