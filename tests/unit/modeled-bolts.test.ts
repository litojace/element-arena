import { describe, expect, it } from "vitest";
import { boltLight } from "../../apps/client/src/courts/modeled-bolts";

const FRAME = 1000 / 60,
  MINUTES = 5 * 60_000;
const play = (how: { low: boolean; reduced: boolean }) =>
  Array.from({ length: Math.round(MINUTES / FRAME) }, (_, i) =>
    boltLight(i * FRAME, 3, how),
  );

/** When each strike begins (ms), and which bolt it is. */
function strikes(frames: number[][]) {
  return frames.flatMap((now, i) =>
    now.flatMap((light, bolt) =>
      light > 0 && !(frames[i - 1]?.[bolt] > 0)
        ? [{ at: i * FRAME, bolt }]
        : [],
    ),
  );
}

describe("far lightning", () => {
  const high = play({ low: false, reduced: false });

  it("strikes one bolt at a time, every 6 to 10 seconds, each in its turn", () => {
    expect(Math.max(...high.map((f) => f.filter((l) => l > 0).length))).toBe(1);
    const all = strikes(high);
    expect(new Set(all.map((s) => s.bolt)).size).toBe(3);
    const gaps = all.slice(1).map((s, i) => s.at - all[i].at);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(6000 - FRAME);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(10_000 + FRAME);
  });

  it("rises over a few frames and dies away slowly, never in one step", () => {
    const first = high.map((f) => Math.max(...f));
    const steps = first.slice(1).map((l, i) => l - first[i]);
    expect(Math.max(...first)).toBeGreaterThan(0.9);
    expect(Math.max(...steps)).toBeLessThan(0.25);
    expect(Math.min(...steps)).toBeGreaterThan(-0.05);
  });

  it("keeps one bolt on Low, as often as ever", () => {
    const low = strikes(play({ low: true, reduced: false }));
    expect(new Set(low.map((s) => s.bolt))).toEqual(new Set([0]));
    expect(low).toHaveLength(strikes(high).length);
  });

  it("holds one still and faint with Reduce motion", () => {
    for (const low of [false, true]) {
      const still = play({ low, reduced: true });
      const first = still.map((f) => f[0]);
      expect(first[0]).toBe(0);
      expect(first.every((l, i) => !i || l >= first[i - 1])).toBe(true);
      expect(new Set(first.slice(200)).size).toBe(1);
      expect(first[200]).toBeLessThan(0.4);
      expect(still.every((f) => !f[1] && !f[2])).toBe(true);
    }
  });
});
