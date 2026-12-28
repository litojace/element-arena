/** A paw that comes up behind the box for its lid stays under the face over it. */
import { describe, expect, it } from "vitest";
import { pawLands } from "../../scripts/series/props/lid-poses";

/** Over the lid's edge, in the place's units: higher is on a cheek or an eye. */
const FACE = 17;

describe("a paw that lands on the lid", () => {
  const ups = Array.from({ length: 61 }, (_, i) => pawLands(i / 60, 600, 0.2));

  it("never rises over the face behind it", () => {
    expect(Math.max(...ups.map(({ up }) => up))).toBeLessThan(FACE);
  });
  it("begins behind the lid, and ends on its edge", () => {
    expect(ups[0]).toMatchObject({ up: -6, before: false });
    expect(ups.at(-1)).toMatchObject({ before: true });
    expect(ups.at(-1)!.up).toBeCloseTo(0);
  });
});
