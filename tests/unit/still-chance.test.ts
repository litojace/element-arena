import { afterEach, describe, expect, it, vi } from "vitest";
import { runUp } from "../../apps/client/src/skins/still-skin";

// A still is held for a whole fight, so what it holds is not left to luck:
// what a skin sheds on the way to it comes at an even beat (still-skin.ts).
afterEach(() => vi.restoreAllMocks());

/** The steps, of the run-up's sixteen, in which each rate shed. */
const beats = (...rates: number[]) => {
  const out: number[][] = rates.map(() => []);
  let step = 0;
  runUp((_now, dt, chance) => {
    rates.forEach((rate, i) => chance(rate, dt) && out[i].push(step));
    step++;
  });
  return out;
};

describe("what a skin sheds on the way to its still", () => {
  it.each([0, 0.999])("is the same whatever the dice say (%s)", (roll) => {
    vi.spyOn(Math, "random").mockReturnValue(roll);
    // 0.8 s at 6 a second is close to five, at 3 to two.
    expect(beats(6)[0]).toHaveLength(5);
    expect(beats(3)[0]).toHaveLength(2);
  });

  it("comes evenly, not in one breath", () => {
    const [at] = beats(6),
      gaps = at.slice(1).map((step, i) => step - at[i]);
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(1);
  });

  it("keeps two effects of one rate to their number together", () => {
    const [a, b] = beats(6, 6);
    expect(a.length + b.length).toBe(10);
    expect(Math.min(a.length, b.length)).toBeGreaterThan(0);
  });

  it("starts afresh for the next look", () => {
    expect(beats(3)).toEqual(beats(3));
  });
});
