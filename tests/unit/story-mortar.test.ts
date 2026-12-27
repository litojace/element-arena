import { expect, it } from "vitest";
import { rockAt } from "../../apps/client/src/story/bodies/mortar-body";
import { mochiGive } from "../../apps/client/src/story/keepers/snoozaku-dream-pieces";

/*
 * Astrabun's mortar when it is knocked (bodies/mortar-body.ts), and its
 * mochi, which the dream's last step squashes too: both come to rest, and
 * neither jumps between two frames.
 */
const FRAME = 1 / 60;
const frames = Array.from({ length: 90 }, (_, i) => i * FRAME);
const biggestStep = (values: number[]) =>
  Math.max(...values.slice(1).map((v, i) => Math.abs(v - values[i])));

it("rocks a little on a knock, and stands again", () => {
  const tilt = frames.map(rockAt);
  expect(Math.max(...tilt)).toBeGreaterThan(0.03);
  expect(biggestStep(tilt)).toBeLessThan(0.035);
  expect(tilt.at(-1)).toBe(0);
  expect(rockAt(Infinity), "never knocked").toBe(0);
  expect(rockAt(-FRAME), "the knock is still to come").toBe(0);
});

it("gives, springs back and rests at its own size", () => {
  const tall = frames.map((s) => mochiGive(s).sy);
  expect(Math.min(...tall)).toBeLessThan(0.8);
  expect(Math.max(...tall)).toBeGreaterThan(1);
  // Its quickest is the first frame: a thirteenth of its height.
  expect(biggestStep(tall)).toBeLessThan(0.08);
  for (const since of [1, Infinity])
    expect(mochiGive(since)).toEqual({ sx: 1, sy: 1 });
});
