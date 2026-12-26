import { describe, expect, it } from "vitest";
import { RUSH_LANE, legsOf } from "../../apps/client/src/battle/dash-path";
import { roundEnd } from "../../apps/client/src/ultimate-fx/charge-lane";

/** The lane's colour used to stop straight across its end ring (26 Dec). */
describe("the lane a charge warns of", () => {
  it("is filled round its end, as far as it hits", () => {
    for (const to of [
      { x: 400, y: 100 },
      { x: 100, y: -300 },
      { x: -50, y: 260 },
    ]) {
      const legs = legsOf([{ x: 100, y: 100 }, to]),
        { angle } = legs[legs.length - 1],
        cap = roundEnd(legs, to),
        [on, off] = [Math.cos(angle), Math.sin(angle)],
        ahead = cap.map((p) => (p.x - to.x) * on + (p.y - to.y) * off),
        aside = cap.map((p) => (p.y - to.y) * on - (p.x - to.x) * off);
      for (const p of cap)
        expect(Math.hypot(p.x - to.x, p.y - to.y)).toBeCloseTo(RUSH_LANE);
      // From the right side of the lane, round the front, to its left.
      expect(aside[0]).toBeCloseTo(RUSH_LANE);
      expect(aside[aside.length - 1]).toBeCloseTo(-RUSH_LANE);
      expect(Math.min(...ahead)).toBeGreaterThan(-0.01);
      expect(Math.max(...ahead)).toBeCloseTo(RUSH_LANE);
    }
  });
});
