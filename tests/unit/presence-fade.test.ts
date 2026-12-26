import { describe, expect, it } from "vitest";
import {
  approach,
  eased,
  PresenceFades,
} from "../../apps/client/src/animation/presence-fade";

// Blinks fade (owner, 16 Dec): a status mark, a cast glyph or an orb eases
// in when its thing starts and out when it ends, never in one frame.

describe("presence fades", () => {
  it("steps toward on or off at the given speeds", () => {
    expect(approach(0, true, 50, 100, 200)).toBeCloseTo(0.5);
    expect(approach(1, false, 50, 100, 200)).toBeCloseTo(0.75);
    expect(approach(0.9, true, 50, 100, 200)).toBe(1);
    expect(approach(0.1, false, 50, 100, 200)).toBe(0);
    expect(approach(0, true, 16, 0, 0)).toBe(1);
    expect(approach(1, false, 16, 0, 0)).toBe(0);
    expect(approach(0.5, true, -10, 100, 100)).toBe(0.5);
  });

  it("a mark starts from nothing, rises over several frames, and fades after its thing ends", () => {
    const fades = new PresenceFades(100, 150);
    const frame = 1000 / 60;
    const seen: number[] = [];
    let now = 0;
    for (let f = 0; f < 12; f++, now += frame)
      seen.push(fades.step("p1:shield", true, now));
    for (let f = 0; f < 14; f++, now += frame)
      seen.push(fades.step("p1:shield", false, now));
    expect(seen[0]).toBe(0);
    expect(seen[11]).toBe(1);
    expect(seen.at(-1)).toBe(0);
    for (let i = 1; i < seen.length; i++)
      expect(Math.abs(seen[i] - seen[i - 1])).toBeLessThan(0.3);
  });

  it("forgets marks of fighters no longer drawn", () => {
    const fades = new PresenceFades(100, 150);
    fades.step("gone:shield", true, 0);
    fades.step("gone:shield", true, 100);
    fades.prune(5000);
    // Back later, it starts again from nothing rather than at full.
    expect(fades.step("gone:shield", true, 5016)).toBe(0);
  });

  it("eases a linear level into an S-curve with fixed ends", () => {
    expect(eased(0)).toBe(0);
    expect(eased(1)).toBe(1);
    expect(eased(0.5)).toBeCloseTo(0.5);
  });
});
