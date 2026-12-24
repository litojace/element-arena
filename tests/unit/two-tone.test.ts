import { describe, expect, it } from "vitest";
import { levelness, twoToneLine } from "../../apps/client/src/fx-bits/two-tone";
import type { G } from "../../apps/client/src/fx-kits";
import type { Pt } from "../../apps/client/src/ultimate-fx/solids";
import { fakeScene } from "./ultimate-scene";

const INK = 0x201810,
  PALE = 0xe0d0c0,
  upper = { out: 2, color: INK, alpha: 0.6 },
  lower = { out: 3, color: PALE, alpha: 0.4 };

/** The corners of the one shape a line is: its upper edge, its lower edge. */
function drawn(p: Pt, q: Pt) {
  const { graphics, triangles } = fakeScene(),
    styles: number[][] = [],
    plain = graphics(),
    g: G = new Proxy(plain, {
      get: (t, key) =>
        key === "fillGradientStyle"
          ? (...a: number[]) => (styles.push(a), g)
          : key === "fillStyle"
            ? () => g
            : t[key],
    });
  twoToneLine(g, p, q, upper, lower);
  return { triangles, styles };
}

describe("a two-tone line", () => {
  const A = { x: 10, y: 50 },
    B = { x: 90, y: 50 };

  it("is one shape: its upper tone above the line, its lower one below", () => {
    for (const [p, q] of [
      [A, B],
      [B, A],
    ]) {
      const { triangles, styles } = drawn(p, q);
      expect(triangles.length).toBe(2);
      // Corner by corner: top left, bottom left, bottom right.
      expect(triangles[0].filter((_, i) => i % 2)).toEqual([48, 53, 53]);
      expect(styles).toEqual([[INK, INK, PALE, PALE, 0.6, 0.6, 0.4, 0.4]]);
    }
  });

  it("is as wide however it runs, and nothing where it has no length", () => {
    const [x0, y0, x1, y1] = drawn(A, { x: 40, y: 90 }).triangles[0];
    expect(Math.hypot(x1 - x0, y1 - y0)).toBeCloseTo(5);
    expect(drawn(A, A).triangles).toEqual([]);
  });

  it("knows how level a line runs", () => {
    expect(levelness(A, B)).toBe(1);
    expect(levelness(A, { x: 10, y: 90 })).toBe(0);
    expect(levelness(A, A)).toBe(0);
  });
});
