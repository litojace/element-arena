import { describe, expect, it } from "vitest";
import {
  cutAtFloor,
  linesAbove,
  shapeAbove,
} from "../../apps/client/src/ultimate-fx/cut-at-floor";
import { fakeScene } from "./ultimate-scene";

const square = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 10 },
  { x: 0, y: 10 },
];

describe("a figure cut off at the floor", () => {
  it("keeps the part of an outline above it, closed along the floor", () => {
    expect(shapeAbove(square, 4)).toEqual([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 4 },
      { x: 0, y: 4 },
    ]);
    expect(shapeAbove(square, 20)).toEqual(square);
    expect(shapeAbove(square, -1)).toEqual([]);
  });

  it("draws no line along the cut", () => {
    const zigzag = [0, 10, 0, 10].map((y, i) => ({ x: i * 10, y }));
    expect(linesAbove(zigzag, 5)).toEqual([
      [
        { x: 0, y: 0 },
        { x: 5, y: 5 },
      ],
      [
        { x: 15, y: 5 },
        { x: 20, y: 0 },
        { x: 25, y: 5 },
      ],
    ]);
  });

  it("draws nothing below the floor", () => {
    const { graphics, outlines } = fakeScene({ held: true });
    cutAtFloor(graphics(), 4).fillPoints(square, true);
    cutAtFloor(graphics(), -1).fillPoints(square, true);
    expect(outlines).toHaveLength(1);
    expect(Math.max(...outlines[0].map((p) => p.y))).toBe(4);
  });
});
