import { describe, expect, it } from "vitest";
import { arcSegments } from "../../apps/client/src/graphics-list/arc-segments";
import { costMeter } from "./fx-cost";

// The auras draw only triangles, so their cost test never asked the meter
// about a circle or an outline: it threw on both once #1617 moved the
// renderer's helpers (24 Dec 2026).
describe("the cost meter of a drawing (fx-cost.ts)", () => {
  it("counts a circle as a fan of the renderer's own segments, uncut", () => {
    const { g, cost } = costMeter();
    g.fillStyle(0xffffff, 1);
    g.fillCircle(0, 0, 9);
    // Two pixels a unit (PIXELS).
    expect(cost.triangles).toBeGreaterThanOrEqual(arcSegments(18) - 2);
    expect(cost.area).toBeGreaterThan(0.95 * Math.PI * 81);
    expect(cost.area).toBeLessThanOrEqual(Math.PI * 81);
    expect(cost.cut).toBe(0);
  });

  it("counts the corners of a shape a match must cut up", () => {
    const { g, cost } = costMeter();
    g.fillStyle(0xffffff, 1);
    // An L: six corners, and the first again to close it.
    g.fillPoints(
      [
        { x: 0, y: 0 },
        { x: 9, y: 0 },
        { x: 9, y: 3 },
        { x: 3, y: 3 },
        { x: 3, y: 9 },
        { x: 0, y: 9 },
      ] as never,
      true,
    );
    expect(cost.cut).toBe(7);
  });
});
