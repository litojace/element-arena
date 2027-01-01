import { describe, expect, it } from "vitest";
import {
  spotLeftCss,
  spotWidth,
  spotWidthCss,
} from "../../apps/client/src/story/comic/spot-width";

describe("a thing held between two figures", () => {
  // 852 by 393 and 1440 by 900: the ribbon sized by the panel's width alone
  // stuck out of a hand on one or stopped short of it on the other.
  it("ends as far from each of them at every panel shape", () => {
    const spot = { width: 52, inset: 21.6 };
    for (const panel of [
      { width: 700, height: 249 },
      { width: 1404, height: 576 },
    ]) {
      const apart = 0.52 * panel.width;
      const reach = (apart - spotWidth(spot, panel)!) / 2;
      expect(reach / panel.height).toBeCloseTo(0.216);
    }
    expect(spotWidth({}, { width: 700, height: 249 })).toBeUndefined();
  });

  it("asks a still for the same, with a plain width under it", () => {
    expect(spotWidthCss({ width: 52, inset: 20 }, 2)).toEqual([
      "72%",
      "calc(104% - 80cqh)",
    ]);
    expect(spotWidthCss({ width: 38 })).toEqual(["38%"]);
    expect(spotWidthCss({})).toEqual([]);
  });
});

describe("where a spot stands across its panel", () => {
  // The "YOU" tag left out what moves two who touch to where they meet
  // (aside), and lay under the stone you poke (31 Dec).
  it("counts how far it stands aside, in its own heights", () => {
    const spot = { x: 49, bottom: 14, height: 50 };
    expect(spotLeftCss(spot)).toEqual(["49%"]);
    expect(spotLeftCss({ ...spot, aside: -0.5 })).toEqual([
      "39%",
      "calc(49% + -25cqh)",
    ]);
  });
});
