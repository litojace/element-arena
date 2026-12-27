// Where an eased animation reaches a point of its progress (story/ease-time.ts).
import { describe, expect, it } from "vitest";
import {
  cssBezier,
  timeAtProgress,
} from "../../apps/client/src/story/ease-time";

describe("timeAtProgress", () => {
  it("is the progress itself on a linear curve", () => {
    for (const p of [0, 0.25, 0.6, 1])
      expect(timeAtProgress([0, 0, 1, 1], p)).toBeCloseTo(p, 4);
  });
  it("comes early on an ease-out and late on an ease-in", () => {
    // CSS's ease-out and ease-in at half their progress.
    expect(timeAtProgress([0, 0, 0.58, 1], 0.5)).toBeCloseTo(0.3425, 3);
    expect(timeAtProgress([0.42, 0, 1, 1], 0.5)).toBeCloseTo(0.6575, 3);
  });
  it("refuses a curve that overshoots, naming it", () => {
    expect(() => timeAtProgress([0.3, 1.4, 0.6, 1], 0.5)).toThrow(
      "cubic-bezier(0.3, 1.4, 0.6, 1)",
    );
  });
  it("writes the curve as CSS does", () => {
    expect(cssBezier([0.2, 0.8, 0.3, 1])).toBe(
      "cubic-bezier(0.2, 0.8, 0.3, 1)",
    );
  });
});
