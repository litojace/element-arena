import { describe, expect, it, vi } from "vitest";
import {
  farSoleHigher,
  FEET_APART,
  feetApart,
} from "../../scripts/series/engine/feet-apart";
import {
  PLANTED,
  plantedSeen,
} from "../../scripts/series/episodes/ep2/cast/strides";
import { lookingDown } from "../../scripts/series/episodes/ep2/clips/lenses";

// (The game's drawings and their paths: nothing is painted here.)
vi.mock("../../scripts/series/engine/figures", () => ({
  ...{ CELL: {}, CELL_SCALE: 1, createFigures: vi.fn() },
}));
vi.hoisted(() => vi.stubGlobal("Path2D", class {}));

describe("the feet of one who stands in profile", () => {
  it("are on one line in a flat pose, as nobody asked for more", () => {
    expect(farSoleHigher(PLANTED)).toBe(0);
    expect(farSoleHigher(undefined)).toBe(0);
  });
  it("leave the near foot and both hips where they were", () => {
    const [far, near] = feetApart(PLANTED, (away) => away / 2);
    expect(near).toEqual(PLANTED[1]);
    expect(far.hip).toEqual(PLANTED[0].hip);
    expect(far.foot.x).toBe(PLANTED[0].foot.x);
  });
  // (Shot 35: the far foot was as low as the near one, seen from above.)
  it("has the far sole higher on a floor seen from above, by its lens", () => {
    const at = { x: 1, y: 2, up: 0 },
      lens = lookingDown(at, { focal: 3500, on: { x: 540, y: 1300 } }),
      higher = farSoleHigher(plantedSeen(lens, at))!,
      // (As steep as the eye is over it.)
      steep = (lens.eye.up - at.up) / (lens.eye.y - at.y);
    expect(higher).toBeGreaterThan(0);
    expect(higher / (FEET_APART * steep)).toBeCloseTo(1, 1);
  });
  it("is not asked of a foot in the air", () => {
    const [far, near] = PLANTED;
    expect(farSoleHigher([{ ...far, down: false }, near])).toBeUndefined();
  });
});
