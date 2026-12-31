import { describe, expect, it } from "vitest";
import {
  arcLight,
  arcWay,
  forkWay,
} from "../../apps/client/src/boss-skills/storm-twins/tip-arc";

const A = { x: 100, y: 200 },
  B = { x: 180, y: 190 };

describe("the current between the Storm Twins' tips", () => {
  it("leaves one tip and lands on the other, over them", () => {
    for (let beat = 0; beat < 12; beat++) {
      const way = arcWay(A, B, beat);
      expect(way[0]).toEqual(A);
      expect(way.at(-1)!.x).toBeCloseTo(B.x);
      expect(way.at(-1)!.y).toBeCloseTo(B.y);
      const middle = way.slice(1, -1).map((p) => p.y);
      expect(Math.min(...middle)).toBeLessThan(B.y - 10);
    }
  });
  it("finds another way each beat", () => {
    for (let beat = 0; beat < 12; beat++) {
      const now = arcWay(A, B, beat),
        next = arcWay(A, B, beat + 1),
        moved = now.map((p, i) => Math.hypot(p.x - next[i].x, p.y - next[i].y));
      expect(Math.max(...moved)).toBeGreaterThan(10);
    }
  });
  it("grows its forks out of its own bends", () => {
    const way = arcWay(A, B, 3);
    for (let i = 1; i < way.length - 1; i++) {
      const fork = forkWay(way, i, 20);
      expect(fork[0]).toEqual(way[i]);
      for (const p of fork)
        expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
    }
  });
  it("swells and sinks from beat to beat, and never blinks", () => {
    expect(arcLight(0)).toBeCloseTo(arcLight(1));
    let was = arcLight(0);
    // Sixty frames a second, three beats: a twentieth of a beat each.
    for (let k = 0.05; k <= 1.001; k += 0.05) {
      const now = arcLight(Math.min(1, k));
      expect(Math.abs(now - was)).toBeLessThan(0.25);
      expect(now).toBeGreaterThan(0.5);
      was = now;
    }
  });
});
