/** The box on a head stays there (episodes/ep2/cast/tipping.ts). */
import { describe, expect, it } from "vitest";
import {
  tippingFault,
  weighed,
} from "../../scripts/series/episodes/ep2/cast/tipping";

/** A picture of 10 x 2 with so many dots in each column. */
function picture(columns: readonly number[]) {
  const [width, height] = [columns.length, 2],
    data = new Uint8ClampedArray(width * height * 4);
  columns.forEach((dots, x) => {
    for (let y = 0; y < dots; y++) data[(y * width + x) * 4 + 3] = 255;
  });
  return { data, width, height };
}
describe("the box on a head", () => {
  it("weighs a head: a thin snout moves its middle little", () => {
    expect(weighed(picture([0, 0, 2, 2, 2, 2, 0, 0]))).toEqual({
      ...{ middle: 4, wide: 4 },
    });
    const { middle, wide } = weighed(picture([0, 1, 2, 2, 2, 2, 0, 0]));
    expect(wide).toBe(5);
    expect(middle).toBeCloseTo(33.5 / 9);
  });
  it("says so when nothing is drawn", () => {
    expect(() => weighed(picture([0, 0]))).toThrow("No head");
  });
  it("is over the head's middle, or would tip", () => {
    const head = { middle: 100, wide: 200 };
    expect(tippingFault(130, head)).toBeUndefined();
    expect(tippingFault(60, head)).toBeUndefined();
    expect(tippingFault(150, head)).toContain("25%");
    expect(tippingFault(50, head)).toContain("25%");
  });
});
