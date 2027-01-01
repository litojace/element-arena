import { PLAZA_POND } from "../../packages/shared/src/plaza";
import { describe, expect, it } from "vitest";
import { koiCanLeap } from "../../apps/client/src/plaza/plaza-koi";

const { x, y, rx, ry } = PLAZA_POND;

describe("a koi's leap", () => {
  it("is not made by the far bank, where it would pass over the stones", () => {
    expect(koiCanLeap(PLAZA_POND, x, y - ry * 0.5)).toBe(false);
    expect(koiCanLeap(PLAZA_POND, x - rx * 0.55, y - ry * 0.4)).toBe(false);
  });

  it("is made from most of where the koi swim", () => {
    // The path of plaza-scene.ts: round the middle, 0.55 by 0.5 of the pond.
    const places = Array.from({ length: 360 }, (_, i) => (i / 360) * 62.8);
    const clear = places.filter((a) =>
      koiCanLeap(
        PLAZA_POND,
        x + Math.cos(a) * rx * 0.55,
        y + Math.sin(a * 1.3) * ry * 0.5,
      ),
    );
    expect(clear.length).toBeGreaterThan(places.length * 0.55);
  });
});
