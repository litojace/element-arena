import { describe, expect, it } from "vitest";
import { boxReachesDown } from "../../scripts/series/episodes/ep2/cast/box-foot";
import { BOX } from "../../scripts/series/episodes/ep2/kitchen-map";

describe("how far a box in the air reaches down", () => {
  const still = { stands: 0, tilt: 0, roll: 0 };
  it("is half its height upright, whichever wall it faces", () => {
    expect(boxReachesDown(still)).toBeCloseTo(BOX.tall / 2);
    expect(boxReachesDown({ ...still, stands: 63 })).toBeCloseTo(BOX.tall / 2);
  });
  it("is half its width or depth on its side", () => {
    expect(boxReachesDown({ ...still, roll: 90 })).toBeCloseTo(BOX.wide / 2);
    expect(boxReachesDown({ ...still, tilt: -90 })).toBeCloseTo(BOX.deep / 2);
  });
  it("is more on an edge than on any side", () => {
    expect(boxReachesDown({ ...still, roll: 45 })).toBeGreaterThan(
      Math.max(BOX.wide, BOX.tall) / 2,
    );
  });
});
