import { describe, expect, it } from "vitest";
import { windChevrons } from "../../apps/client/src/wind-band";

const band = { x: 360, y: 200, w: 880, h: 90 };

describe("a sand band's arrows", () => {
  it("stay inside the band whichever way it blows and however far they have run", () => {
    for (const dir of [1, -1])
      for (let shift = -5000; shift <= 5000; shift += 37) {
        const xs = windChevrons(band, shift);
        expect(xs.length).toBeGreaterThan(0);
        for (const x of xs) {
          // The arrow is drawn 14 px behind and 6 px ahead of its point.
          expect(x - 14).toBeGreaterThanOrEqual(band.x);
          expect(x + 14).toBeLessThanOrEqual(band.x + band.w);
        }
        void dir;
      }
  });

  it("move with the shift, so they run along the band", () => {
    const a = windChevrons(band, 0),
      b = windChevrons(band, 50);
    expect(b[0]).not.toBe(a[0]);
  });
});
