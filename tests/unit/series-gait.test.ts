import { describe, expect, it, vi } from "vitest";

// (Steps are numbers only; the rigs behind them need a browser.)
vi.mock("../../scripts/series/engine/figures", () => ({
  ...{ CELL: {}, CELL_SCALE: 1, createFigures: vi.fn() },
}));
vi.stubGlobal(
  "Path2D",
  class {
    constructor() {
      return new Proxy({}, { get: () => () => {} });
    }
  },
);
const { gaitAt, runOver } = await import("../../scripts/series/engine/gait");

describe("steps", () => {
  it("short quick steps don't toss a body up", () => {
    const way = runOver({ from: 0, to: 400, size: 1 });
    // Two rig units a frame: a step of 18 in nine of them.
    const rises = Array.from(
      { length: 90 },
      (_, frame) =>
        gaitAt(way, { x: 100 + 2 * frame, y: 0, size: 1 }, "right").rise,
    );
    expect(Math.max(...rises)).toBeGreaterThan(0.3);
    for (let i = 1; i < rises.length; i++)
      expect(Math.abs(rises[i] - rises[i - 1]), `at frame ${i}`).toBeLessThan(
        1.5,
      );
  });
});
