import { describe, expect, it } from "vitest";
import { shadeAt } from "../../apps/client/src/story/comic/cast-light";

/** The look as it was drawn first: three layers, each over all the cast. */
function threeLayers(own: number, channel: 0 | 1 | 2, x: number) {
  const night = [26, 28, 74][channel],
    lamp = [255, 178, 92][channel];
  const left = Math.max(0, 1 - x / 0.8);
  const inTheDark = own * (1 - 0.36) + night * 0.36;
  const broughtUp = inTheDark * (1 + 0.42 * left);
  return broughtUp * (1 - 0.13 * left) + lamp * 0.13 * left;
}

describe("the lanterns' light on a comic's cast", () => {
  it("is one colour laid once, the same as its three layers", () => {
    for (const x of [0, 0.2, 0.5, 0.79, 0.8, 1])
      for (const own of [0, 90, 200])
        for (const channel of [0, 1, 2] as const) {
          const { colour, alpha } = shadeAt(x);
          const once = own * (1 - alpha) + colour[channel] * alpha;
          expect(once).toBeCloseTo(threeLayers(own, channel, x), 6);
        }
  });

  it("is a colour a canvas can draw, everywhere across the panel", () => {
    for (let x = 0; x <= 1; x += 0.05) {
      const { colour, alpha } = shadeAt(x);
      for (const c of [...colour, alpha * 255]) {
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThanOrEqual(255);
      }
    }
  });
});
