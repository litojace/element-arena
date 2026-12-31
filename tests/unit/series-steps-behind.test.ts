import { describe, expect, it, vi } from "vitest";

// (The figures come with the game's engine, which wants a window,
// and with their outlines: nothing is drawn here.)
vi.mock("phaser", () => ({ default: {} }));
vi.stubGlobal("Path2D", class {});
const { gaitAt, runOver } = await import("../../scripts/series/engine/gait");

/** How far ahead of its body a foot gets on a run to the left, in rig units. */
function furthestAhead(keepsBehind: boolean) {
  const reach = 4,
    way = runOver({ from: 200, to: 0, size: 1, step: 25, reach, keepsBehind });
  let most = 0;
  for (let x = 160; x > 40; x -= 0.5)
    for (const { foot } of gaitAt(way, { x, y: 0, size: 1 }, "left").legs)
      most = Math.max(most, -foot.x);
  return { most, reach };
}

describe("the steps of one that pushes a thing ahead of it", () => {
  it("swings no foot past where it comes down", () => {
    const { most, reach } = furthestAhead(true);
    expect(most).toBeLessThanOrEqual(reach + 1e-6);
  });
  it("which a foot on its own way does", () => {
    const { most, reach } = furthestAhead(false);
    expect(most).toBeGreaterThan(reach + 0.5);
  });
});
