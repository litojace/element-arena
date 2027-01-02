import { describe, expect, it } from "vitest";
import {
  previewCanvas,
  previewTextureScale,
} from "../../apps/client/src/shop-preview-layout";

describe("a stage's canvas and the parts on it, at the screen's pixels", () => {
  /** The Lobby's framing, with room for a tapped fighter's moves. */
  const lobby = { width: 650, height: 825 };
  it("holds exactly the pixels of the box it shows in", () => {
    // An iPad Pro 13", an iPhone 17 Pro Max and an iPhone SE.
    for (const [box, density] of [
      [{ width: 910, height: 1144 }, 2],
      [{ width: 427, height: 537 }, 3],
      [{ width: 322, height: 404 }, 2],
    ] as const) {
      const c = previewCanvas(lobby, box, density);
      expect([c.width, c.height]).toEqual([
        box.width * density,
        box.height * density,
      ]);
      // The whole framing fits in it.
      expect(lobby.width * c.resolution).toBeLessThanOrEqual(c.width);
      expect(lobby.height * c.resolution).toBeLessThanOrEqual(c.height + 1e-6);
    }
  });
  it("keeps the framing's shape in a box of another, and stays in its budget", () => {
    const square = previewCanvas(lobby, { width: 600, height: 600 }, 1);
    expect(square).toMatchObject({ height: 600, width: 473 });
    // A 4K desktop's stage: fewer pixels, the same shape.
    const big = previewCanvas(lobby, { width: 1820, height: 2310 }, 2);
    expect(big.width * big.height).toBeLessThanOrEqual(4_510_000);
    expect(big.width / big.height).toBeCloseTo(1820 / 2310, 3);
  });
  it("asks for parts at least as fine as they are drawn", () => {
    for (const rig of [2.3, 3.9, 6.4, 7.8, 11.1]) {
      expect(previewTextureScale(rig)).toBeGreaterThanOrEqual(rig / 2);
      expect(previewTextureScale(rig) - rig / 2).toBeLessThan(0.25);
    }
    // The Shop's 1.05 isn't worth more memory.
    expect(previewTextureScale(2.1)).toBe(1);
  });
});
