import { describe, expect, it } from "vitest";
import { bluntEnds } from "../visual/harness/line-ends";

/**
 * A line that stops short at its full width is found, and one that thins out or
 * meets another is not: what the raised arms are measured with
 * (tests/visual/raised-shoulders.spec.ts).
 */
const LINE = 8;
type Run = readonly [x: number, y: number, half: number][];
/** A picture of ink laid along runs, each place as wide as it says. */
const drawn = (...runs: Run[]) =>
  bluntEnds({
    width: 120,
    height: 80,
    line: LINE,
    near: () => true,
    ink: (x, y) =>
      runs.some((run) =>
        run.some(([px, py, half]) => Math.hypot(px - x, py - y) <= half),
      ),
  });
const level = (from: number, to: number, half: (x: number) => number): Run =>
  Array.from({ length: to - from + 1 }, (_, i) => [
    from + i,
    40,
    half(from + i),
  ]);
const upright: Run = Array.from({ length: 90 }, (_, i) => [
  80,
  i - 5,
  LINE / 2,
]);
const whole = () => LINE / 2;

describe("where a line stops short", () => {
  it("finds the blunt end of one that stops in the open", () => {
    const ends = drawn(level(-5, 60, whole));
    expect(ends).toHaveLength(1);
    expect(Math.abs(ends[0].x - 60)).toBeLessThan(LINE);
    expect(ends[0].y).toBeCloseTo(40, -1);
  });
  it("passes one that thins to nothing", () => {
    const thins = (x: number) => (x < 30 ? 4 : Math.max(0, 4 - (x - 30) / 10));
    expect(drawn(level(-5, 70, thins))).toEqual([]);
  });
  it("passes one that runs into another", () => {
    expect(drawn(level(-5, 80, whole), upright)).toEqual([]);
  });
  it("passes a dark fill", () => {
    expect(drawn([[60, 40, 20]])).toEqual([]);
  });
});
