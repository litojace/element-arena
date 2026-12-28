/** The film's prints have three claws ahead of the sole, not a stack of toes. */
import { describe, expect, it, vi } from "vitest";
import { withClaws } from "../../scripts/series/props/road-prints";

const pen = () => ({
  ...{ beginPath: vi.fn(), ellipse: vi.fn(), moveTo: vi.fn() },
  ...{ quadraticCurveTo: vi.fn(), stroke: vi.fn() },
  ...{ save: vi.fn(), restore: vi.fn() },
  ...{ lineCap: "butt" as CanvasLineCap, lineWidth: 1, strokeStyle: "" },
});
type Pen = ReturnType<typeof pen>;
/** One hollow and its rim, as the comic's painter presses them. */
const press = (c: Pen, x: number, y: number, s: number) => {
  c.ellipse(x, y, s, s * 0.42, 0, 0, 7);
  c.ellipse(x + s * 0.15, y + s * 0.3, s * 0.8, s * 0.14, 0, 0, 7);
};
const print = (toes: number) => (c: Pen) => {
  press(c, 100, 700, 5);
  for (let i = 0; i < toes; i++) press(c, 106.5, 696 + i * 2.6, 1.7);
};

describe("prints on the road", () => {
  it("leaves the round toes out and draws claws ahead of the sole", () => {
    const c = pen(),
      { ellipse } = c;
    withClaws(c, print(4));
    expect(ellipse).toHaveBeenCalledTimes(2);
    const starts = c.moveTo.mock.calls;
    expect(new Set(starts.map(([, y]) => y)).size).toBe(3);
    // Within the sole's own height, and ahead of its middle.
    for (const [x, y] of starts) {
      expect(x).toBeGreaterThan(104);
      expect(Math.abs(y - 700)).toBeLessThan(5 * 0.42);
    }
    expect(c.ellipse).toBe(ellipse);
  });
  it("says so when the painter draws its toes another way", () => {
    expect(() => withClaws(pen(), print(3))).toThrow("not 8 each");
  });
});
