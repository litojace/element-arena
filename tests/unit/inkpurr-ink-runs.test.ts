import { describe, expect, it } from "vitest";
import {
  running,
  stain,
  type Run,
} from "../../apps/client/src/boss-redesign/inkpurr/runs";

/** A drop off a paw, falling 40 units to bare floor. */
const PAW_RUN: Run = {
  key: "paw",
  at: { x: 37, y: -34 },
  floor: 6,
  late: 0,
  z: 1,
  slow: 2.1,
  stains: true,
};
const STEP = 1 / 60;
const moments = Array.from({ length: 101 }, (_, i) =>
  stain("spot", 0, 0, i / 100),
);

describe("the ink Inkpurr drips on bare floor", () => {
  it("stays dark until it is small: a whole pale spot read as a stray disc", () => {
    for (const { alpha, size } of moments.slice(10))
      if (size! > 0.4) expect(alpha, `at size ${size}`).toBeGreaterThan(0.85);
  });

  it("comes and goes without a blink", () => {
    expect(moments[0].alpha).toBe(0);
    expect(moments[100].alpha).toBeCloseTo(0);
    for (let i = 1; i < moments.length; i++) {
      const change = moments[i].alpha - moments[i - 1].alpha;
      expect(Math.abs(change), `at ${i}%`).toBeLessThan(0.2);
      expect(moments[i].size).toBeGreaterThan(0);
    }
  });

  it("lies only where a drop has just landed", () => {
    for (const phase of [1, 2, 3]) {
      // A spot may lie there already as the clock starts.
      let lay = true,
        landings = 0;
      for (let clock = 0; clock < 14; clock += STEP) {
        const shown = running(PAW_RUN, clock, phase),
          spot = shown.find((s) => s.piece === "spot"),
          splash = shown.find((s) => s.piece.startsWith("splash_"));
        if (spot && !lay) {
          landings++;
          const at = { x: PAW_RUN.at.x, y: PAW_RUN.floor };
          expect(spot, `phase ${phase}`).toMatchObject(at);
          expect(splash, `phase ${phase}`).toMatchObject(at);
        }
        lay = !!spot;
      }
      expect(landings).toBeGreaterThan(0);
    }
  });
});
