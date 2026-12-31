import { describe, expect, it } from "vitest";
import { drawTunnelMound } from "../../apps/client/src/animation/tunnel-mound";
import { fakeScene } from "./ultimate-scene";

/** Pangrove's mound shows an enemy where it digs: no smaller, always there. */
describe("the mound over Pangrove's Tunnel", () => {
  const R = 30,
    drawn = (heading: number, churn = 0) => {
      const { graphics, outlines, paints } = fakeScene();
      drawTunnelMound(
        graphics() as never,
        { churn, heading },
        { x: 0, y: 0, r: R },
        1,
      );
      return { all: outlines.flat(), paints };
    };

  it.each([0, Math.PI / 2, Math.PI])(
    "is as big as it was, dug at %s",
    (way) => {
      const { all } = drawn(way),
        xs = all.map((p) => p.x);
      // The old heap was 2.3 of its size across.
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(R * 2.2);
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(R * 2.8);
      expect(Math.min(...all.map((p) => p.y))).toBeLessThan(-R * 0.8);
    },
  );

  it("points its plates the way it digs", () => {
    const tip = (way: number) =>
      drawn(way).all.reduce((a, b) => (b.y < a.y ? b : a)).x;
    expect(tip(0)).toBeGreaterThan(tip(Math.PI) + 5);
  });
});
