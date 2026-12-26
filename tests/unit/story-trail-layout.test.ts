// The story trail's layout (apps/client/src/story/world/trail/trail-layout.ts):
// where its stops sit, what the view shows of it, and how far it pans.
import { describe, expect, it } from "vitest";
import {
  centredOffset,
  fitTrailHeight,
  panReach,
  TRAIL_FOOT_GAP,
  TRAIL_SHOWN,
  trailLayout,
} from "../../apps/client/src/story/world/trail/trail-layout";

describe("the story trail's layout", () => {
  const layout = trailLayout(12);

  // Owner, 21 Dec: "bỏ luôn phần đồng cỏ ở phía dưới": the view is cut
  // just under the lowest stop's stars, at every size.
  it("sits the lowest stop's stars just above the view's foot", () => {
    for (const [viewH, below] of [
      [375, 50],
      [390, 50],
      [900, 86],
    ] as const) {
      const belows = layout.spots.map(() => below);
      const h = fitTrailHeight(layout, viewH, belows);
      const lowest = Math.max(
        ...layout.spots.map(([, y], i) => y * h + belows[i]),
      );
      expect(viewH - lowest, `at ${viewH}`).toBeCloseTo(TRAIL_FOOT_GAP);
      // And the painting still reaches the foot.
      expect(viewH / h, `at ${viewH}`).toBeLessThanOrEqual(TRAIL_SHOWN);
    }
  });

  it("keeps the stops in one band on the plain", () => {
    const ys = layout.spots.map(([, y]) => y);
    expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(0.05);
    expect(Math.min(...ys)).toBeGreaterThan(0.5);
  });

  it("pans only as far as the Keeper in the middle of what shows", () => {
    // A desktop: 1440 wide, a card of 352 px over the right.
    const h = 900 / TRAIL_SHOWN;
    const fullW = 1440;
    const viewW = 1440 - 352;
    const reach = panReach(layout, h, viewW, fullW);
    const least = fullW - reach;
    const last = layout.spots[layout.spots.length - 1][0] * h;
    expect(last + least).toBeCloseTo(viewW / 2);
    // Centring on the Keeper lands on that same end.
    expect(centredOffset(last / h, h, viewW, reach / h, fullW)).toBeCloseTo(
      least,
    );
    // Never past the painted world.
    expect(reach).toBeLessThanOrEqual(layout.width * h);
  });

  it("never pans past the painted world on a narrow screen", () => {
    const h = 375 / TRAIL_SHOWN;
    expect(panReach(layout, h, 300, 900)).toBe(
      Math.min(
        layout.width * h,
        layout.spots[layout.spots.length - 1][0] * h + 900 - 150,
      ),
    );
    expect(panReach(trailLayout(1), h, 400, 1600)).toBe(
      trailLayout(1).width * h,
    );
  });
});
