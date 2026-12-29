/** Whoever stands behind the box reaches over its lid's far edge, however the
 *  box is turned (scripts/series/props/box-panels.ts, engine/edge.ts). */
import { expect, test } from "vitest";
import { heightOn } from "../../scripts/series/engine/edge";
import { onStep } from "../../scripts/series/episodes/ep1/box-views";
import { farEdge } from "../../scripts/series/props/box-panels";

const BOX = { x: 630, y: 567 };

test("from the front that edge is the lid's back, level", () => {
  const edge = farEdge(BOX);
  expect(heightOn(edge, 600)).toBeCloseTo(heightOn(edge, 660), 5);
  expect(heightOn(edge, 630)).toBeLessThan(BOX.y - 75);
});
test("seen from higher up it is higher in the picture, and slants", () => {
  const edge = farEdge(BOX, onStep(BOX)),
    [left, middle, right] = [590, 640, 670].map((x) => heightOn(edge, x));
  expect(middle).toBeLessThan(heightOn(farEdge(BOX), 640) - 8);
  expect(Math.max(left, right) - middle).toBeGreaterThan(1);
});
test("past its ends it goes on level", () => {
  const edge = farEdge(BOX, onStep(BOX));
  expect(heightOn(edge, 0)).toBe(edge[0][1]);
  expect(heightOn(edge, 2000)).toBe(edge[edge.length - 1][1]);
});
