import { expect, it } from "vitest";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import {
  filmFrames,
  gameFrame,
  isSlow,
} from "../../scripts/instagram/reels-2-0/slow-motion";

const scene = { seconds: 3, slow: { from: 2, seconds: 1, rate: 0.1 } };

it("films as long as the slow end lasts, not the fight", () => {
  expect(filmFrames(scene)).toBe(3 * FPS);
  expect(filmFrames({ seconds: 3 })).toBe(3 * FPS);
  expect(filmFrames({ ...scene, slow: { ...scene.slow, seconds: 2 } })).toBe(
    4 * FPS,
  );
});

it("shows every frame of the game until then, and few of them after", () => {
  const shown = [0, 59, 60, 69, 70, 89].map((f) => gameFrame(scene, f));
  expect(shown).toEqual([0, 59, 60, 60, 61, 62]);
  expect([59, 60].map((f) => isSlow(scene, f))).toEqual([false, true]);
});

it("leaves a film without it alone", () => {
  expect(gameFrame({}, 1000)).toBe(1000);
  expect(isSlow({}, 1000)).toBe(false);
});
