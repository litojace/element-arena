import { describe, expect, it } from "vitest";
import { cutPane } from "../../apps/client/src/art/cut-pane";
import type { Point } from "../../apps/client/src/art/cut-facets";

// One pane of the Sun Atrium's window, for the fight and for the comic's
// painted hall: the facets must fill the pane, with no gap and no overlap.
const area = (pts: readonly Point[]) =>
  Math.abs(
    pts.reduce((sum, [x, y], i) => {
      const [nx, ny] = pts[(i + 1) % pts.length]!;
      return sum + x * ny - nx * y;
    }, 0),
  ) / 2;

describe("a cut pane", () => {
  it.each([
    ["the fight's cuts", [0, 0.1, 0.5, 0.9, 1], [0, 0.1, 0.5, 0.9, 1]],
    [
      "the painted hall's",
      [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1],
      [0, 0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95, 1],
    ],
  ])("is filled by its facets: %s", (_, across, out) => {
    const pane = {
      from: 0,
      to: 4,
      inner: 0,
      outer: 10,
      // A flat box, so its area is known: 4 across, 10 out.
      point: (a: number, r: number): Point => [a, r],
      across,
      out,
    };
    const facets = cutPane(pane);
    expect(facets).toHaveLength((across.length - 1) * (out.length - 1));
    expect(facets.reduce((sum, f) => sum + area(f.at), 0)).toBeCloseTo(40);
    for (const { facing, far } of facets) {
      for (const f of facing) expect(Math.abs(f)).toBeLessThanOrEqual(1);
      expect(far).toBeGreaterThanOrEqual(0);
      expect(far).toBeLessThan(1);
    }
  });
});
