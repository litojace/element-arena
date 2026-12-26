import { describe, expect, it } from "vitest";
import { controlGrowth } from "../../apps/client/src/input/control-growth";
import { plazaControls } from "../../apps/client/src/plaza/plaza-screen-size";

/*
 * What the Plaza's stylesheet places its Dash and Jump by. Where that puts
 * them on the screen: tests/visual/plaza-control-place.spec.ts.
 */
const NOTHING = { "--pz-grow": "0", "--pz-inset": "0px", "--pz-lift": "0px" };

describe("the Plaza's controls by the screen", () => {
  it("a phone's stay in its corner, and so do a narrow Split View's", () => {
    for (const [width, height] of [
      [667, 375],
      [844, 390],
      [852, 393],
      [932, 430],
      [390, 844],
      [375, 1032],
    ])
      expect(plazaControls(true, width, height)).toEqual(NOTHING);
  });

  it("a computer's never move, however big its window", () => {
    for (const [width, height] of [
      [1133, 744],
      [1440, 900],
      [2560, 1440],
    ])
      expect(plazaControls(false, width, height)).toEqual(NOTHING);
  });

  it("a tablet's and an open fold's stand as much further in and higher as a fight's", () => {
    for (const [width, height] of [
      [841, 701],
      [1133, 744],
      [1180, 820],
      [1366, 1024],
    ]) {
      const { inset, lift } = controlGrowth(width, height);
      expect(inset).toBeGreaterThan(0);
      expect(lift).toBeGreaterThan(0);
      expect(plazaControls(true, width, height)).toMatchObject({
        "--pz-inset": `${inset}px`,
        "--pz-lift": `${lift}px`,
      });
    }
  });
});
