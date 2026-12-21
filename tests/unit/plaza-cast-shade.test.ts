import { describe, expect, it } from "vitest";
import {
  EVERY_MS,
  castAlpha,
  castShadeDue,
} from "../../apps/client/src/plaza/plaza-cast-shade";

// The cast shade follows the sun, fading over minutes (LEAD's review,
// 21 Dec: the trees' and masts' cast shade showed at midnight).
describe("the Plaza's cast shade", () => {
  it("is full by day and gone at night", () => {
    expect(castAlpha(0)).toBe(1);
    expect(castAlpha(1)).toBe(0);
  });

  it("moves in small steps, never more than 2.5% at once as the clock turns", () => {
    // Dusk: night() goes 0 to 1 over 0.1 of a day, about 144 minutes.
    let prev = castAlpha(0);
    for (let m = 1; m <= 144; m++) {
      const a = castAlpha(m / 144);
      expect(Math.abs(a - prev)).toBeLessThanOrEqual(1 / 40 + 1e-9);
      prev = a;
    }
  });

  it("is put together again at most once a minute while it fades", () => {
    expect(castShadeDue(1, 0.975, 0, EVERY_MS - 1)).toBe(false);
    expect(castShadeDue(1, 0.975, 0, EVERY_MS)).toBe(true);
    expect(castShadeDue(0.5, 0.5, 0, 10 * EVERY_MS)).toBe(false);
  });

  it("lands at once on a jump you ask for (the clock's tap)", () => {
    expect(castShadeDue(1, 0, 0, 10)).toBe(true);
  });
});
