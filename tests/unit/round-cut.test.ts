import { describe, expect, it } from "vitest";
import { roundCut } from "../../apps/client/src/graphics-list/round-cut";

/** Every side of every triangle, as "lower-higher", and how often it is used. */
function sides(n: number) {
  const used = new Map<string, number>(),
    cut = roundCut(n);
  for (let i = 0; i < cut.length; i += 3)
    for (const [a, b] of [
      [cut[i], cut[i + 1]],
      [cut[i + 1], cut[i + 2]],
      [cut[i + 2], cut[i]],
    ]) {
      const side = `${Math.min(a, b)}-${Math.max(a, b)}`;
      used.set(side, (used.get(side) ?? 0) + 1);
    }
  return used;
}
/** How long the sides inside a circle of `n` points are, its radius 1. */
const inside = (used: Map<string, number>, n: number) =>
  [...used]
    .filter(([, times]) => times === 2)
    .reduce((sum, [side]) => {
      const [a, b] = side.split("-").map(Number);
      return sum + 2 * Math.abs(Math.sin(((b - a) * Math.PI) / n));
    }, 0);

describe("cutting a convex shape into triangles", () => {
  it("covers it once: its outline used once, every side inside by two", () => {
    for (let n = 3; n <= 120; n++) {
      expect(roundCut(n)).toHaveLength((n - 2) * 3);
      const used = sides(n);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        expect(used.get(`${Math.min(i, j)}-${Math.max(i, j)}`)).toBe(1);
      }
      expect([...used.values()].filter((times) => times === 2)).toHaveLength(
        n - 3,
      );
      expect(used.size).toBe(2 * n - 3);
    }
  });

  it("lays about half the length of sides inside a circle that a fan does", () => {
    const n = 32;
    let fan = 0;
    for (let i = 2; i < n - 1; i++) fan += 2 * Math.sin((i * Math.PI) / n);
    expect(inside(sides(n), n)).toBeLessThan(fan * 0.52);
  });

  it("cuts nothing where there is no shape", () => {
    for (const n of [0, 1, 2]) expect(roundCut(n)).toHaveLength(0);
  });
});
