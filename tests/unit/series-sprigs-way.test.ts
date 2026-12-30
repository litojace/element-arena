import { describe, expect, it } from "vitest";
import { alongTheWay } from "../../scripts/series/props/sprigs-way";

const from = { x: 1261, y: 668, turn: 1.1 },
  worn = { x: 1322, y: 690, turn: -1.2 },
  at = (gone: number) => alongTheWay({ from, gone, rises: 24 }, worn);

describe("a sprig on its way to whoever will wear it", () => {
  it("sets out where it lies", () => {
    expect(at(0)).toEqual(from);
  });
  it("comes in just as it is worn: same place, same lean", () => {
    for (const [what, is] of Object.entries(at(1)))
      expect(is).toBeCloseTo(worn[what as keyof typeof worn], 9);
  });
  it("rises on its way, and never jumps", () => {
    expect(at(0.5).y).toBeCloseTo((from.y + worn.y) / 2 - 24, 9);
    for (let i = 1; i <= 100; i++) {
      const [a, b] = [at((i - 1) / 100), at(i / 100)];
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(1.5);
    }
  });
});
