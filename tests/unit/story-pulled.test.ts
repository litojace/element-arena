import { describe, expect, it } from "vitest";
import { pulledAt } from "../../apps/client/src/story/comic/pulled";

const LASTS = 1700;
const way = (from: number, to: number) =>
  pulledAt(from * LASTS, LASTS) - pulledAt(to * LASTS, LASTS);

describe("the pull of a magnet (walkIn `pulled`)", () => {
  it("starts where it was, tugs, and holds", () => {
    expect(pulledAt(-10, LASTS)).toBe(1);
    expect(way(0, 0.1)).toBeGreaterThan(0.03);
    expect(way(0.1, 0.33)).toBe(0);
  });
  it("goes faster the nearer it is, and runs into it", () => {
    const tenths = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((k) => way(k, k + 0.1));
    for (let i = 1; i < tenths.length; i++)
      expect(tenths[i]).toBeGreaterThan(tenths[i - 1]);
    expect(pulledAt(LASTS - 1, LASTS)).toBeLessThan(0);
  });
  it("bounces off a little, less each time, and sticks", () => {
    const off = Array.from({ length: 60 }, (_, i) =>
      pulledAt(LASTS + 10 * i, LASTS),
    );
    expect(Math.min(...off.slice(8))).toBeGreaterThanOrEqual(0);
    expect(Math.max(...off.slice(0, 26))).toBeGreaterThan(0.03);
    expect(Math.max(...off.slice(26))).toBeLessThan(0.02);
    expect(pulledAt(LASTS + 500, LASTS)).toBe(0);
  });
  it("jumps nowhere", () => {
    for (let ms = 0; ms < LASTS + 600; ms += 10)
      expect(
        Math.abs(pulledAt(ms, LASTS) - pulledAt(ms + 10, LASTS)),
      ).toBeLessThan(0.022);
  });
});
