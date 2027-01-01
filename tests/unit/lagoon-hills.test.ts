// The lagoon's four sand hills: what looks like land must be safe to stand on.
import { describe, expect, it } from "vitest";
import { TIDEWYRM } from "../../packages/shared/src/raid";
import { HILLS, heightAt, shoreAt } from "../../apps/client/src/lagoon/hills";
import { ISLAND_RADII } from "../../apps/client/src/raid-lagoon-pieces";

const ROUND = Array.from({ length: 360 }, (_, i) => (i * Math.PI) / 180);

describe("the lagoon's sand hills", () => {
  it("has one of its own for each island", () => {
    expect(HILLS.length).toBe(TIDEWYRM.islands.length);
    const outlines = HILLS.map((hill) =>
      ROUND.map((a) => shoreAt(hill, 78, a).toFixed(1)).join(),
    );
    expect(new Set(outlines).size).toBe(HILLS.length);
  });
  it("keeps its dry sand inside the circle that is safe, and nearly fills it", () => {
    for (const R of ISLAND_RADII)
      for (const hill of HILLS)
        for (const a of ROUND) {
          const shore = shoreAt(hill, R, a);
          expect(shore).toBeLessThan(R);
          expect(shore).toBeGreaterThanOrEqual(R - (9 * R) / 78 - 1e-9);
          expect(heightAt(hill, R, Math.cos(a) * R, Math.sin(a) * R)).toBe(0);
        }
  });
  it("rises in one smooth swell, with no crease in its middle", () => {
    for (const hill of HILLS) {
      const near = ROUND.map((a) =>
        heightAt(hill, 78, Math.cos(a) * 2, Math.sin(a) * 2),
      );
      expect(Math.max(...near) - Math.min(...near)).toBeLessThan(3);
      expect(near[0]).toBeGreaterThan(4);
    }
  });
});
