import { afterEach, describe, expect, it, vi } from "vitest";
import { GFX } from "../../apps/client/src/hub-art/gfx";
import { drawTreeButterflies } from "../../apps/client/src/plaza/plaza-air";
import { PLAZA_TREES } from "../../packages/shared/src/plaza";

afterEach(() => vi.restoreAllMocks());

/** Where each butterfly is drawn at a moment, the whole map in sight. */
function drawnAt(time: number) {
  const at: { x: number; y: number; who?: object }[] = [];
  vi.spyOn(GFX, "butterfly").mockImplementation((_g, _t, x, y, _c, _s, who) => {
    at.push({ x, y, who });
  });
  drawTreeButterflies({} as CanvasRenderingContext2D, PLAZA_TREES, time, {
    x0: -1e4,
    y0: -1e4,
    x1: 1e4,
    y1: 1e4,
  });
  return at;
}

describe("the small butterflies round the Plaza's trees", () => {
  // Higher up they hung in the air beside a narrow crown, and two by one tree
  // flew through each other.
  it("each keep to a tree of their own, low by its foot", () => {
    const own = new Map<number, number>();
    for (let time = 0; time < 30; time += 0.5)
      drawnAt(time).forEach(({ x, y }, i) => {
        const near = PLAZA_TREES.findIndex(
          (t) => Math.abs(x - t.x) <= 60 && Math.abs(y - (t.y - 8)) <= 14,
        );
        expect(near, `butterfly ${i} at ${time} s`).toBeGreaterThanOrEqual(0);
        if (time === 0) own.set(i, near);
      });
    expect(own.size).toBe(10);
    expect(new Set(own.values()).size).toBe(own.size);
  });

  // One of them drawn as another leans by the other's flight.
  it("each fly as themselves", () => {
    const [before, after] = [drawnAt(1), drawnAt(2)].map((all) =>
      all.map(({ who }) => who),
    );
    expect(new Set(before).size).toBe(10);
    expect(before.every((who) => who)).toBe(true);
    expect(after).toEqual(before);
  });
});
