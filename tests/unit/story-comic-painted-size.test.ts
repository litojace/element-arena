import { describe, expect, it } from "vitest";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import { paintedSizes } from "../../apps/client/src/story/comic/painted-size";

// A panel's px a rig unit for one that fills it (comicZoom).
const FULL = 3;
const sizeOf = (who: string, tall: number) =>
  paintedSizes([{ who, tall } as PoseOrder], FULL).get(who as PoseOrder["who"]);

describe("how big a comic's figures are painted", () => {
  // Chapter 7's ribbon, 12 rig units flat and stretched to 13 % of the
  // panel, was painted from two thirds of the pixels it fills there: blurred.
  it("gives a flat guest all it needs, by its own height", () => {
    const tall = 0.13;
    const fills = (FULL * tall * 100) / 12;
    expect(sizeOf("ribbon", tall)).toBeGreaterThanOrEqual(
      Math.min(FULL, fills),
    );
  });

  it("paints a small figure from no more than it needs", () => {
    expect(sizeOf("voltkit", 0.13)).toBeLessThan(FULL);
    expect(sizeOf("voltkit", 0.6)).toBe(FULL);
  });
});
