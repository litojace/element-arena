import { describe, expect, it } from "vitest";
import { krakenArm } from "../../apps/client/src/ultimate-fx/kraken-arm";
import { heals } from "../../apps/client/src/ultimate-fx/landslide";
import { fakeScene } from "./ultimate-scene";

type Pt = { x: number; y: number };
const lowest = (outline: Pt[]) => Math.max(...outline.map((p) => p.y));
/** Where a solid of an ultimate is cut, the cut has a shape and its ink. */
describe("cut ends", () => {
  it("round a kraken's arm off where it comes through the floor", () => {
    const { graphics, outlines } = fakeScene();
    krakenArm(
      graphics(),
      {
        ...{ x: 500, y: 400, toward: 0, long: 120, wide: 16 },
        ...{ rise: Math.PI / 2, bend: 1, sway: 0, sunk: 0 },
      },
      0x7b5be0,
      1,
      true,
    );
    const ink = outlines[0]!,
      foot = lowest(ink);
    expect(foot).toBeGreaterThan(405);
    // Round: only its middle is that low, not a side of it.
    const low = ink.filter((p) => p.y > foot - 1).map((p) => p.x);
    expect(Math.max(...low) - Math.min(...low)).toBeLessThan(16);
  });

  it("keep the landslide's floor buried for as long as its rim stands", () => {
    for (let k = 0; k <= 1; k += 0.02) {
      const { rim, buried } = heals(k);
      if (rim > 0.1) expect(buried, `at ${k}`).toBeGreaterThan(0.95);
    }
    expect(heals(1)).toEqual({ rim: 0, buried: 0 });
  });
});
