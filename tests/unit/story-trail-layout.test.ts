// The story trail's layout (apps/client/src/story/world/trail/trail-layout.ts):
// where its stops sit, what the view shows of it, and how far it pans.
import { describe, expect, it } from "vitest";
import {
  centredOffset,
  panReach,
  TRAIL_SHOWN,
  trailLayout,
} from "../../apps/client/src/story/world/trail/trail-layout";

describe("the story trail's layout", () => {
  const layout = trailLayout(12);

  // Owner, 21 Dec: "bỏ luôn phần đồng cỏ ở phía dưới": the view shows the
  // trail down to just under its lowest stop's stars, no plain below.
  it("keeps every stop in the shown band, its stars just above the cut", () => {
    const ys = layout.spots.map(([, y]) => y);
    // A phone's hero stop reaches about 0.12 of the trail's height below its
    // centre with its stars (story-trail.css; story-trail.spec.ts measures).
    expect(Math.max(...ys) + 0.12).toBeLessThan(TRAIL_SHOWN);
    // And not much more: the land in front is a strip.
    expect(TRAIL_SHOWN - Math.max(...ys)).toBeLessThan(0.2);
    // Below the far land's edge, so every stop stands on the plain.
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
