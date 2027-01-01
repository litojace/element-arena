// The lagoon's four sand hills: what looks like land must be safe to stand on.
import { describe, expect, it } from "vitest";
import { TIDEWYRM } from "../../packages/shared/src/raid";
import {
  HILLS,
  SHORE,
  heightAt,
  shoreAt,
} from "../../apps/client/src/lagoon/hills";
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
  it("keeps its dry sand inside the circle that is safe", () => {
    for (const R of ISLAND_RADII)
      for (const hill of HILLS)
        for (const a of ROUND) {
          const shore = shoreAt(hill, R, a),
            k = R / 78;
          expect(shore).toBeLessThanOrEqual(R - SHORE.least * k + 1e-9);
          expect(shore).toBeGreaterThanOrEqual(R - SHORE.deepest * k - 1e-9);
          expect(heightAt(hill, R, Math.cos(a) * R, Math.sin(a) * R)).toBe(0);
        }
  });
  it("has real bays, so no hill is a round coin", () => {
    for (const hill of HILLS) {
      const shore = ROUND.map((a) => shoreAt(hill, 78, a));
      expect(Math.max(...shore) - Math.min(...shore)).toBeGreaterThan(10);
    }
  });
  it("stands highest behind its middle, where no fighter's feet are hidden", () => {
    for (const hill of HILLS) {
      let high = 0,
        at = 0;
      for (let x = -76; x <= 76; x += 4)
        for (let y = -76; y <= 76; y += 4) {
          const h = heightAt(hill, 78, x, y);
          if (h > high) [high, at] = [h, y];
        }
      expect(at).toBeLessThan(0);
      expect(high).toBeGreaterThan(12);
    }
  });
});
