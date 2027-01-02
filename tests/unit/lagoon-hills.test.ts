// The lagoon's four sand hills: what looks like land must be safe to stand on.
import { describe, expect, it } from "vitest";
import { TIDEWYRM } from "../../packages/shared/src/raid";
import { existsSync } from "node:fs";
import {
  FIND_ROOMS,
  FINDS,
  FINDS_PICTURE,
} from "../../apps/client/src/lagoon/find-rooms";
import { PAINTED_DIR } from "../../scripts/court-blender/inputs";
import {
  HILLS,
  SHORE,
  heightAt,
  shoreAt,
} from "../../apps/client/src/lagoon/hills";
import {
  crackLine,
  ISLAND_RADII,
} from "../../apps/client/src/raid-lagoon-pieces";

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
  it("gives each hill a scene of its own, every find on dry sand", () => {
    expect(existsSync(`${PAINTED_DIR}${FINDS_PICTURE}.webp`)).toBe(true);
    const laid = HILLS.flatMap((hill) => hill.finds.map(([name]) => name));
    expect([...laid].sort()).toEqual(Object.keys(FINDS).sort());
    for (const R of ISLAND_RADII)
      for (const hill of HILLS) {
        for (const [, [x, y]] of hill.finds) {
          const far = (Math.hypot(x, y) * R) / 78;
          expect(far).toBeLessThan(shoreAt(hill, R, Math.atan2(y, x)) - 12);
          // The middle, where fighters stand, is left clear.
          expect(far).toBeGreaterThan(28);
        }
        // What is nearer to us is drawn over what is further.
        const rows = hill.finds.map(([, [, y]]) => y);
        expect(rows).toEqual([...rows].sort((a, b) => a - b));
      }
  });
  it("cracks away from the foot of whatever lies on a hill", () => {
    for (const R of ISLAND_RADII)
      for (const [i, hill] of HILLS.entries())
        for (const ci of [0, 1])
          for (const [x, y] of crackLine(R, i, ci).pts)
            for (const [name, at] of hill.finds) {
              const far = Math.hypot(
                x - (at[0] * R) / 78,
                y - (at[1] * R) / 78,
              );
              expect(far, `hill ${i}, crack ${ci}, ${name}`).toBeGreaterThan(
                14,
              );
            }
  });
  it("keeps each find in a room of its own in their picture", () => {
    let end = 0;
    for (const [name, { foot }] of Object.entries(FINDS)) {
      const room = FIND_ROOMS[name as keyof typeof FINDS];
      expect(room.x).toBe(end);
      expect(foot[0]).toBeLessThan(room.w);
      expect(foot[1]).toBeLessThan(room.h);
      end += room.w;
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
