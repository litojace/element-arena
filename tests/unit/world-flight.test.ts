/**
 * The camera's way between the story's world and a land's trail
 * (story/world/flight-path.ts): clear at both ends, all cloud where the page
 * changes, and nothing on the way that blinks.
 */
import { describe, expect, it } from "vitest";
import {
  BANKS,
  HALF,
  bankFrames,
  bankSeen,
  hazeSeen,
} from "../../apps/client/src/story/world/flight-path";

/** A camera's way down, in this many even steps. */
const STEPS = 200;
const depths = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);

describe("the flight through the clouds", () => {
  it("is clear over the world and at the trail", () => {
    for (const depth of [0, 1]) {
      expect(hazeSeen(depth)).toBe(0);
      for (const bank of BANKS) expect(bankSeen(bank, depth).opacity).toBe(0);
    }
  });

  it("hides everything where the page changes", () => {
    expect(hazeSeen(HALF)).toBe(1);
  });

  it("brings every cloud nearer on the way down, and fades it in and out", () => {
    for (const bank of BANKS) {
      const seen = depths.map((depth) => bankSeen(bank, depth));
      seen.slice(1).forEach((now, i) => {
        expect(now.scale).toBeGreaterThanOrEqual(seen[i].scale);
        // The fastest leg passes half the way in about 30 frames.
        expect(Math.abs(now.opacity - seen[i].opacity)).toBeLessThan(0.12);
      });
      expect(Math.max(...seen.map((s) => s.opacity))).toBeGreaterThan(0.9);
    }
  });

  it("rises the way it came down", () => {
    for (const bank of BANKS)
      expect(bankFrames(bank, 1, HALF)).toEqual(
        bankFrames(bank, HALF, 1).reverse(),
      );
  });
});
